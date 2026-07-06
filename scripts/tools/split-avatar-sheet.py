#!/usr/bin/env python3
"""Split 3x3 avatar sheets into named 512x512 WebP files."""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path


AVATAR_NAMES = (
    "happy",
    "laughing",
    "sad",
    "angry",
    "sleepy",
    "bored",
    "inlove",
    "crazy",
    "grin",
)
GRID_SIZE = 3
DEFAULT_OUTPUT_SIZE = 512
DEFAULT_PADDING = 2
DEFAULT_WEBP_QUALITY = 80
DEFAULT_WEBP_METHOD = 6
DEFAULT_WEBP_TARGET_SIZE = 4096
DEFAULT_WEBP_ALPHA_QUALITY = 60
DEFAULT_ALPHA_THRESHOLD = "2%"
DEFAULT_CROP_MARGIN = 0
DEFAULT_MIN_COMPONENT_AREA = 16
DEFAULT_MIN_AVATAR_AREA = 1000
SUPPORTED_IMAGE_EXTENSIONS = (".png", ".webp", ".jpg", ".jpeg")
GEOMETRY_PATTERN = re.compile(
    r"^(?P<width>\d+)x(?P<height>\d+)(?P<x>[+-]\d+)(?P<y>[+-]\d+)$"
)
COMPONENT_PATTERN = re.compile(
    r"^\s*(?P<id>\d+):\s+"
    r"(?P<width>\d+)x(?P<height>\d+)(?P<x>[+-]\d+)(?P<y>[+-]\d+)\s+"
    r"(?P<center_x>-?\d+(?:\.\d+)?),(?P<center_y>-?\d+(?:\.\d+)?)\s+"
    r"(?P<area>\d+)\s+(?P<color>.+)$"
)


def bounded_int(min_value: int, max_value: int | None = None) -> Callable[[str], int]:
    def _parse(raw: str) -> int:
        try:
            value = int(raw)
        except ValueError as error:
            raise argparse.ArgumentTypeError("Expected integer") from error

        if value < min_value or (max_value is not None and value > max_value):
            if max_value is None:
                raise argparse.ArgumentTypeError(f"Expected integer >= {min_value}")
            raise argparse.ArgumentTypeError(
                f"Expected integer in range [{min_value}, {max_value}]"
            )

        return value

    return _parse


def positive_int(raw: str) -> int:
    return bounded_int(1)(raw)


def nonnegative_int(raw: str) -> int:
    return bounded_int(0)(raw)


def percent_threshold(raw: str) -> str:
    threshold = raw.strip()
    if re.fullmatch(r"\d+(?:\.\d+)?%", threshold) is None:
        raise argparse.ArgumentTypeError("Expected percent value in the form N%")

    value = float(threshold[:-1])
    if value < 0 or value > 100:
        raise argparse.ArgumentTypeError("Expected percent value in range [0%, 100%]")

    return threshold


@dataclass(frozen=True)
class AvatarCluster:
    center_x: float
    center_y: float
    left: int
    top: int
    right: int
    bottom: int
    area: int
    source_id: int | None = None

    @property
    def width(self) -> int:
        return self.right - self.left

    @property
    def height(self) -> int:
        return self.bottom - self.top


@dataclass(frozen=True)
class CropPlan:
    geometry: str
    border: int


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Split transparent 3x3 avatar sheets into nine named WebP avatars. "
            "Outputs are 512x512 by default with 2px minimum padding."
        )
    )
    parser.add_argument(
        "input",
        type=Path,
        help="Source 3x3 avatar sheet or directory of sheets.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        help=(
            "Destination folder. For a single file, defaults to a folder named "
            "after the source file. For a directory, defaults to that directory "
            "and creates one subfolder per source file."
        ),
    )
    parser.add_argument(
        "--size",
        type=positive_int,
        default=DEFAULT_OUTPUT_SIZE,
        help=f"Output canvas size in pixels. Defaults to {DEFAULT_OUTPUT_SIZE}.",
    )
    parser.add_argument(
        "--padding",
        type=nonnegative_int,
        default=DEFAULT_PADDING,
        help=f"Minimum transparent padding on every side. Defaults to {DEFAULT_PADDING}.",
    )
    parser.add_argument(
        "--quality",
        type=bounded_int(0, 100),
        default=DEFAULT_WEBP_QUALITY,
        help=f"WebP quality. Defaults to {DEFAULT_WEBP_QUALITY}.",
    )
    parser.add_argument(
        "--compression-level",
        type=bounded_int(0, 6),
        default=DEFAULT_WEBP_METHOD,
        help=(
            "WebP compression effort/method passed to ImageMagick. "
            f"Defaults to {DEFAULT_WEBP_METHOD}."
        ),
    )
    parser.add_argument(
        "--target-size",
        type=nonnegative_int,
        default=DEFAULT_WEBP_TARGET_SIZE,
        help=(
            "Target WebP file size in bytes. Set to 0 to disable size targeting. "
            f"Defaults to {DEFAULT_WEBP_TARGET_SIZE}."
        ),
    )
    parser.add_argument(
        "--alpha-quality",
        type=bounded_int(0, 100),
        default=DEFAULT_WEBP_ALPHA_QUALITY,
        help=(
            "WebP alpha channel quality. Lower values reduce transparent-edge size. "
            f"Defaults to {DEFAULT_WEBP_ALPHA_QUALITY}."
        ),
    )
    parser.add_argument(
        "--alpha-threshold",
        type=percent_threshold,
        default=DEFAULT_ALPHA_THRESHOLD,
        help=(
            "Minimum alpha treated as avatar foreground before centering. "
            f"Defaults to {DEFAULT_ALPHA_THRESHOLD.replace('%', '%%')}."
        ),
    )
    parser.add_argument(
        "--crop-margin",
        type=nonnegative_int,
        default=DEFAULT_CROP_MARGIN,
        help=(
            "Extra source pixels added around each detected avatar crop before resize. "
            f"Defaults to {DEFAULT_CROP_MARGIN}."
        ),
    )
    parser.add_argument(
        "--min-component-area",
        type=nonnegative_int,
        default=DEFAULT_MIN_COMPONENT_AREA,
        help=(
            "Smallest alpha component area to keep as foreground detail. "
            f"Defaults to {DEFAULT_MIN_COMPONENT_AREA}."
        ),
    )
    parser.add_argument(
        "--min-avatar-area",
        type=nonnegative_int,
        default=DEFAULT_MIN_AVATAR_AREA,
        help=(
            "Smallest alpha component area considered an avatar body. "
            f"Defaults to {DEFAULT_MIN_AVATAR_AREA}."
        ),
    )
    parser.add_argument(
        "--magick",
        default="magick",
        help="ImageMagick executable to use. Defaults to 'magick'.",
    )
    args = parser.parse_args()
    if args.padding * 2 >= args.size:
        parser.error("--padding must leave a positive content area.")

    return args


def run_command(command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        command,
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )


def run_binary_command(command: list[str]) -> subprocess.CompletedProcess[bytes]:
    return subprocess.run(
        command,
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )


def require_magick(executable: str) -> None:
    if shutil.which(executable) is None:
        raise RuntimeError(
            f"ImageMagick executable '{executable}' was not found on PATH. "
            "Install ImageMagick or pass --magick with its full path."
        )


def identify_dimensions(image_path: Path, magick: str) -> tuple[int, int]:
    result = run_command(
        [magick, "identify", "-format", "%w %h", str(image_path)]
    )
    width_text, height_text = result.stdout.strip().split()
    return int(width_text), int(height_text)


def parse_geometry(geometry: str) -> tuple[int, int, int, int]:
    match = GEOMETRY_PATTERN.match(geometry)
    if match is None:
        raise ValueError(f"Unexpected ImageMagick geometry: {geometry}")

    return (
        int(match.group("width")),
        int(match.group("height")),
        int(match.group("x")),
        int(match.group("y")),
    )


def parse_component(line: str) -> tuple[AvatarCluster, str] | None:
    match = COMPONENT_PATTERN.match(line)
    if match is None:
        return None

    width = int(match.group("width"))
    height = int(match.group("height"))
    left = int(match.group("x"))
    top = int(match.group("y"))
    component_id = int(match.group("id"))

    return (
        AvatarCluster(
            center_x=float(match.group("center_x")),
            center_y=float(match.group("center_y")),
            left=left,
            top=top,
            right=left + width,
            bottom=top + height,
            area=int(match.group("area")),
            source_id=component_id,
        ),
        match.group("color"),
    )


def is_foreground_color(color: str) -> bool:
    normalized = color.lower()
    return "white" in normalized or "255,255,255" in normalized or "gray(255" in normalized


def connected_alpha_components(
    image_path: Path,
    magick: str,
    alpha_threshold: str,
) -> list[AvatarCluster]:
    result = run_command(
        [
            magick,
            str(image_path),
            "-alpha",
            "extract",
            "-threshold",
            alpha_threshold,
            "-define",
            "connected-components:verbose=true",
            "-connected-components",
            "8",
            "null:",
        ]
    )

    components: list[AvatarCluster] = []
    for line in result.stdout.splitlines():
        parsed = parse_component(line)
        if parsed is None:
            continue

        component, color = parsed
        if is_foreground_color(color):
            components.append(component)

    if not components:
        raise ValueError(f"No visible avatar foreground found in {image_path.name}.")

    return components


def default_output_dir(image_path: Path) -> Path:
    return image_path.with_suffix("")


def is_supported_image(path: Path) -> bool:
    return path.is_file() and path.suffix.lower() in SUPPORTED_IMAGE_EXTENSIONS


def collect_source_images(input_path: Path) -> list[Path]:
    if input_path.is_file():
        if not is_supported_image(input_path):
            raise ValueError(f"Unsupported image type: {input_path}")
        return [input_path]

    if input_path.is_dir():
        source_images = sorted(
            path for path in input_path.iterdir() if is_supported_image(path)
        )
        if not source_images:
            raise ValueError(f"No supported images found in: {input_path}")
        return source_images

    raise FileNotFoundError(f"Source path not found: {input_path}")


def output_dir_for_image(
    input_path: Path,
    image_path: Path,
    output_dir: Path | None,
) -> Path:
    if input_path.is_dir():
        output_root = output_dir if output_dir is not None else input_path
        return output_root / image_path.stem

    return output_dir if output_dir is not None else default_output_dir(image_path)


def squared_distance(first: AvatarCluster, second: AvatarCluster) -> float:
    return (
        (first.center_x - second.center_x) ** 2
        + (first.center_y - second.center_y) ** 2
    )


def split_oversized_component(component: AvatarCluster) -> tuple[AvatarCluster, AvatarCluster]:
    if component.width >= component.height:
        split_x = component.left + component.width // 2
        first_bounds = (component.left, component.top, split_x, component.bottom)
        second_bounds = (split_x, component.top, component.right, component.bottom)
    else:
        split_y = component.top + component.height // 2
        first_bounds = (component.left, component.top, component.right, split_y)
        second_bounds = (component.left, split_y, component.right, component.bottom)

    return tuple(
        AvatarCluster(
            center_x=(left + right) / 2,
            center_y=(top + bottom) / 2,
            left=left,
            top=top,
            right=right,
            bottom=bottom,
            area=max(1, component.area // 2),
            source_id=component.source_id,
        )
        for left, top, right, bottom in (first_bounds, second_bounds)
    )


def choose_avatar_components(
    components: list[AvatarCluster],
    min_avatar_area: int,
) -> tuple[list[AvatarCluster], set[int]]:
    candidates = [
        component for component in components if component.area >= min_avatar_area
    ]
    if not candidates:
        raise ValueError("No avatar-sized alpha components found.")

    while len(candidates) < len(AVATAR_NAMES):
        oversized = max(candidates, key=lambda component: component.area)
        candidates.remove(oversized)
        candidates.extend(split_oversized_component(oversized))

    selected = sorted(candidates, key=lambda component: component.area, reverse=True)[
        : len(AVATAR_NAMES)
    ]
    consumed_source_ids = {
        component.source_id
        for component in selected
        if component.source_id is not None
    }

    return row_major_clusters(selected), consumed_source_ids


def group_decoration_components(
    components: list[AvatarCluster],
    anchors: list[AvatarCluster],
    consumed_source_ids: set[int],
    min_component_area: int,
) -> list[list[AvatarCluster]]:
    groups = [[anchor] for anchor in anchors]

    for component in components:
        if component.area < min_component_area or component.source_id in consumed_source_ids:
            continue

        nearest_index = min(
            range(len(anchors)),
            key=lambda index: squared_distance(component, anchors[index]),
        )
        groups[nearest_index].append(component)

    return groups


def row_major_clusters(clusters: list[AvatarCluster]) -> list[AvatarCluster]:
    sorted_by_y = sorted(clusters, key=lambda cluster: cluster.center_y)
    rows = [
        sorted_by_y[index : index + GRID_SIZE]
        for index in range(0, len(sorted_by_y), GRID_SIZE)
    ]

    return [
        cluster
        for row in rows
        for cluster in sorted(row, key=lambda item: item.center_x)
    ]


def detect_avatar_clusters(
    image_path: Path,
    magick: str,
    alpha_threshold: str,
    min_component_area: int,
    min_avatar_area: int,
) -> list[list[AvatarCluster]]:
    components = connected_alpha_components(
        image_path=image_path,
        magick=magick,
        alpha_threshold=alpha_threshold,
    )
    anchors, consumed_source_ids = choose_avatar_components(
        components=components,
        min_avatar_area=min_avatar_area,
    )
    return group_decoration_components(
        components=components,
        anchors=anchors,
        consumed_source_ids=consumed_source_ids,
        min_component_area=min_component_area,
    )


def crop_plan_for_group(
    group: list[AvatarCluster],
    image_width: int,
    image_height: int,
    crop_margin: int,
) -> CropPlan:
    crop_x = min(component.left for component in group) - crop_margin
    crop_y = min(component.top for component in group) - crop_margin
    crop_right = max(component.right for component in group) + crop_margin
    crop_bottom = max(component.bottom for component in group) + crop_margin
    crop_width = crop_right - crop_x
    crop_height = crop_bottom - crop_y
    border = max(
        0,
        -crop_x,
        -crop_y,
        crop_right - image_width,
        crop_bottom - image_height,
    )

    return CropPlan(
        geometry=f"{crop_width}x{crop_height}+{crop_x + border}+{crop_y + border}",
        border=border,
    )


def split_avatar(
    image_path: Path,
    output_path: Path,
    crop_plan: CropPlan,
    magick: str,
    output_size: int,
    padding: int,
    quality: int,
    compression_level: int,
    target_size: int,
    alpha_quality: int,
) -> None:
    content_size = output_size - (padding * 2)
    if content_size <= 0:
        raise ValueError("--padding must leave a positive content area.")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    border_args = (
        ["-bordercolor", "none", "-border", f"{crop_plan.border}x{crop_plan.border}"]
        if crop_plan.border > 0
        else []
    )
    target_size_args = (
        ["-define", f"webp:target-size={target_size}"] if target_size > 0 else []
    )

    run_command(
        [
            magick,
            str(image_path),
            *border_args,
            "-crop",
            crop_plan.geometry,
            "+repage",
            "-alpha",
            "set",
            "-background",
            "none",
            "-filter",
            "Lanczos",
            "-resize",
            f"{content_size}x{content_size}",
            "-gravity",
            "center",
            "-background",
            "none",
            "-extent",
            f"{output_size}x{output_size}",
            "-background",
            "black",
            "-alpha",
            "background",
            "-quality",
            str(quality),
            "-define",
            f"webp:method={compression_level}",
            "-define",
            f"webp:alpha-quality={alpha_quality}",
            *target_size_args,
            "-strip",
            f"WEBP:{output_path}",
        ]
    )


def split_sheet(
    image_path: Path,
    output_dir: Path,
    magick: str,
    output_size: int,
    padding: int,
    quality: int,
    compression_level: int,
    target_size: int,
    alpha_quality: int,
    alpha_threshold: str,
    crop_margin: int,
    min_component_area: int,
    min_avatar_area: int,
) -> list[Path]:
    print(f"Processing {image_path.name} -> {output_dir}", flush=True)
    width, height = identify_dimensions(image_path, magick)
    output_dir.mkdir(parents=True, exist_ok=True)
    groups = detect_avatar_clusters(
        image_path=image_path,
        magick=magick,
        alpha_threshold=alpha_threshold,
        min_component_area=min_component_area,
        min_avatar_area=min_avatar_area,
    )

    created_files: list[Path] = []
    for index, name in enumerate(AVATAR_NAMES):
        output_path = output_dir / f"{name}.webp"
        split_avatar(
            image_path=image_path,
            output_path=output_path,
            crop_plan=crop_plan_for_group(
                group=groups[index],
                image_width=width,
                image_height=height,
                crop_margin=crop_margin,
            ),
            magick=magick,
            output_size=output_size,
            padding=padding,
            quality=quality,
            compression_level=compression_level,
            target_size=target_size,
            alpha_quality=alpha_quality,
        )
        created_files.append(output_path)

    return created_files


def main() -> int:
    args = parse_args()
    input_path = args.input.expanduser().resolve()

    try:
        require_magick(args.magick)
        explicit_output_dir = (
            args.output_dir.expanduser().resolve()
            if args.output_dir
            else None
        )
        source_images = collect_source_images(input_path)
        created_files: list[Path] = []
        for image_path in source_images:
            created_files.extend(
                split_sheet(
                    image_path=image_path,
                    output_dir=output_dir_for_image(
                        input_path=input_path,
                        image_path=image_path,
                        output_dir=explicit_output_dir,
                    ),
                    magick=args.magick,
                    output_size=args.size,
                    padding=args.padding,
                    quality=args.quality,
                    compression_level=args.compression_level,
                    target_size=args.target_size,
                    alpha_quality=args.alpha_quality,
                    alpha_threshold=args.alpha_threshold,
                    crop_margin=args.crop_margin,
                    min_component_area=args.min_component_area,
                    min_avatar_area=args.min_avatar_area,
                )
            )
    except (
        FileNotFoundError,
        RuntimeError,
        ValueError,
        subprocess.CalledProcessError,
    ) as error:
        print(f"Failed to split avatar sheet: {error}", file=sys.stderr)
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr.strip(), file=sys.stderr)
        return 1

    print(f"Created {len(created_files)} avatars:")
    for output_path in created_files:
        print(f"- {output_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

import type { LobbyCategory } from '../getLobbyGames'
import mockSpindooLobbyDataJson from './mockSpindooLobbyData.json'

/** Source: tmp/spindoo saved www.spindoo.us lobby HTML. */
const mockSpindooLobbyData = mockSpindooLobbyDataJson satisfies { categories: LobbyCategory[] }

export default mockSpindooLobbyData

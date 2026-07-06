/**
 * BackofficeContainer Component
 * Main layout wrapper for the Backoffice mock.
 * Uses full viewport (below demo-ui topbar) with [data-bo] scoping for styles.
 *
 * Provides the Gaming Features layout with:
 * - Sticky header with brand navigation
 * - Sidebar with feature navigation
 * - Main content area with routed views
 */

import React from 'react'
import { BOLayout } from './BOLayout'
import { BOContentRouter } from '../pages/BOContentRouter'

/**
 * Wraps all backoffice content with the Gaming Features layout.
 * Uses BOLayout for header/sidebar and BOContentRouter for content.
 */
export const BackofficeContainer: React.FC = () => {
  return (
    <BOLayout>
      <BOContentRouter />
    </BOLayout>
  )
}

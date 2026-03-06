import type { Plugin, CollectionAfterChangeHook } from 'payload'
import { runWorkflowEngine } from './engine'
import { workflowEndpoints } from './endpoints'

export interface WorkflowEnginePluginConfig {
  /**
   * Add slugs of collections that should trigger workflows automatically on save.
   * e.g. ['blog-posts', 'contracts']
   */
  collections: string[]
}

/**
 * Payload Plugin that injects the Workflow Engine hooks into the specified collections.
 */
export const workflowEnginePlugin =
  (pluginConfig: WorkflowEnginePluginConfig): Plugin =>
  (config) => {
    // 1. We must inject our custom collections inside the plugin,
    // but we already did this in payload.config.ts for easier visibility.
    // If we wanted pure plugin architecture, we'd append them to config.collections here.

    // 2. Attach hooks to watched collections
    const collections = (config.collections || []).map((collection) => {
      if (pluginConfig.collections.includes(collection.slug)) {
        // Let's add an afterChange hook to trigger the workflow evaluation
        const triggerWorkflowHook: CollectionAfterChangeHook = async ({
          doc,
          previousDoc,
          operation,
          req,
        }) => {
          // Fire the workflow engine without blocking the save operation excessively
          // Context flag to prevent infinite loops if we update the doc later
          if (req.context?.skipWorkflowEngine) {
            return doc
          }

          // Evaluate the workflow for this document
          await runWorkflowEngine({
            req,
            payload: req.payload,
            collectionSlug: collection.slug,
            docId: doc.id,
            doc,
            previousDoc,
            operation,
          })

          return doc
        }

        return {
          ...collection,
          hooks: {
            ...collection.hooks,
            afterChange: [...(collection.hooks?.afterChange || []), triggerWorkflowHook],
          },
        }
      }
      return collection
    })

    return {
      ...config,
      collections,
      endpoints: [...(config.endpoints || []), ...workflowEndpoints],
    }
  }

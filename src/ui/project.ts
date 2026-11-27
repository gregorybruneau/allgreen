import { ref } from 'vue'
import { api, type ProjectInspection } from './api.js'

/** The project as last read from the server; `undefined` until the first answer. */
export const inspection = ref<ProjectInspection>()

/** Reads the project and its plans again. */
export async function reloadProject(): Promise<void> {
  inspection.value = await api<ProjectInspection>('GET', '/api/project')
}

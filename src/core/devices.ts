import { devices } from '@playwright/test'
import type { BrowserName } from './schema.js'

type CatalogDescriptor = (typeof devices)[string]

/** A device descriptor: Playwright's shape, where only the viewport and mobile flag are guaranteed (Desktop has no more). */
export type DeviceDescriptor = Partial<CatalogDescriptor> &
  Pick<CatalogDescriptor, 'viewport' | 'isMobile'>

/** `'Desktop'` or any device name from Playwright's catalog. */
export type DeviceName = 'Desktop' | (string & {})

const DESKTOP: DeviceDescriptor = {
  viewport: { width: 1440, height: 900 },
  isMobile: false,
}

/** True when `name` is `'Desktop'` or a key of Playwright's device catalog. */
export function isDeviceName(name: string): name is DeviceName {
  return name === 'Desktop' || Object.hasOwn(devices, name)
}

/** Resolves a device name to its descriptor; throws on an unknown name. */
export function resolveDevice(name: DeviceName): DeviceDescriptor {
  if (name === 'Desktop') return DESKTOP
  const device = Object.hasOwn(devices, name) ? devices[name] : undefined
  if (!device) throw new Error(`Unknown device: ${name}`)
  return device
}

/** Whether `browser` can emulate `name` (Playwright's Firefox has no mobile emulation). */
export function supportsBrowser(name: DeviceName, browser: BrowserName): boolean {
  return !(browser === 'firefox' && resolveDevice(name).isMobile)
}

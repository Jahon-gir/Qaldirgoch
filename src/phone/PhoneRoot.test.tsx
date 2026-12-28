// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { frameScale, PhoneRoot } from './PhoneRoot'

describe('PhoneRoot', () => {
  it('testda (ramkasiz) ilovani toʻgʻridan-toʻgʻri chiqaradi', () => {
    render(<PhoneRoot><p>ilova</p></PhoneRoot>)
    expect(screen.getByText('ilova')).toBeTruthy()
    expect(screen.queryByLabelText('Bosh ekranga qaytish')).toBeNull()
  })
  it('ramka past oynaga ham, katta panelga ham sigʻadi', () => {
    for (const [w, h] of [[1280, 580], [1366, 640], [1920, 950], [3840, 2160], [1080, 1920]]) {
      const k = frameScale(w, h)
      expect(k * 864).toBeLessThanOrEqual(h)
      expect(k * 410).toBeLessThanOrEqual(w)
    }
  })
})

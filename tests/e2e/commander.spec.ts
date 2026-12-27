import { test, expect } from '@playwright/test'

async function openCommander(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('navigation', { name: 'Start menu' }).getByRole('button', { name: /ByteGeist Commander/ }).click()
  return page.getByRole('dialog', { name: 'ByteGeist Commander', exact: true })
}

async function widthOf(pane: import('@playwright/test').Locator, columnIndex = 0) {
  return pane.locator('colgroup col').nth(columnIndex).evaluate(element => Number.parseFloat((element as HTMLTableColElement).style.width))
}

async function dragColumn(pane: import('@playwright/test').Locator, name: string, pixels: number) {
  const handle = pane.getByRole('button', { name })
  const box = (await handle.boundingBox())!
  await pane.page().mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await pane.page().mouse.down()
  await pane.page().mouse.move(box.x + box.width / 2 + pixels, box.y + box.height / 2)
  await pane.page().mouse.up()
}

test('Commander keeps independent columns and folder history through simulated restart', async ({ page }) => {
  await page.goto('/')
  let commander = await openCommander(page)
  const left = commander.getByRole('region', { name: 'Left pane' })
  const right = commander.getByRole('region', { name: 'Right pane' })

  const initialLeft = await widthOf(left)
  await dragColumn(left, 'Resize Left Name column', 64)
  await dragColumn(right, 'Resize Right Name column', 32)
  expect(await widthOf(left)).toBeGreaterThan(initialLeft + 40)
  expect(await widthOf(right)).toBeGreaterThan(initialLeft)
  expect(await widthOf(right)).toBeLessThan(await widthOf(left))

  await left.getByRole('button', { name: 'Resize Left Name column' }).dblclick()
  expect(await widthOf(left)).toBeLessThan(initialLeft + 64)

  await left.getByRole('button', { name: 'Folder ..', exact: true }).dblclick()
  await left.getByRole('button', { name: 'Folder Documents', exact: true }).dblclick()
  await right.getByRole('button', { name: 'Folder Projects', exact: true }).dblclick()

  await left.getByRole('button', { name: 'Show recent folders for Left pane' }).click()
  const recent = left.getByRole('menu', { name: 'Left pane recent folders' })
  await expect(recent.getByRole('menuitem').first()).toHaveText('C:\\Documents')
  await expect(recent.getByRole('menuitem', { name: 'C:\\', exact: true })).toHaveCount(1)
  await expect(recent.getByRole('menuitem', { name: 'C:\\Downloads', exact: true })).toHaveCount(1)

  const savedLeftWidth = await widthOf(left)
  const savedRightWidth = await widthOf(right)
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('navigation', { name: 'Start menu' }).getByRole('button', { name: 'Shut Down…' }).click()
  await page.getByRole('alertdialog', { name: 'Shut Down ByteGeist OS' }).getByRole('button', { name: 'Restart' }).click()
  await page.getByRole('region', { name: 'Virtual computer reboot' }).getByRole('button', { name: 'Skip startup' }).click()
  commander = await openCommander(page)
  const reloadedLeft = commander.getByRole('region', { name: 'Left pane' })
  const reloadedRight = commander.getByRole('region', { name: 'Right pane' })
  await expect(reloadedLeft.locator('.commander-pathbar > strong')).toHaveText('C:\\Documents')
  await expect(reloadedRight.locator('.commander-pathbar > strong')).toHaveText('C:\\Projects')
  expect(await widthOf(reloadedLeft)).toBe(savedLeftWidth)
  expect(await widthOf(reloadedRight)).toBe(savedRightWidth)
  await reloadedLeft.getByRole('button', { name: 'Show recent folders for Left pane' }).click()
  await expect(reloadedLeft.getByRole('menuitem', { name: 'C:\\Downloads', exact: true })).toHaveCount(1)
})

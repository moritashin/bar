import { it, expect } from 'vitest'
import { menu } from '../src/menu/catalog'
import data from '../src/data/recipes.json'
import type { Recipe } from '../src/menu/model'
const rows = data as Recipe[]
it('预览保留所有有出处的配方，正式菜单仍只收录真正试调的项目', () => {
  const demo = { ...rows[0], tried: false }
  const checked = { ...rows[1], tried: true }
  expect(menu([demo, checked], true)).toEqual([demo, checked])
  expect(menu([demo, checked], false)).toEqual([checked])
})
it('原参考库 30 个编号均保留，12 个自拟编号已移出菜单', () => {
  const ids = rows.map((r) => r.id)
  expect(ids).toEqual(
    expect.arrayContaining([
      'tea-sake',
      'gin-jasmine',
      'blackcurrant',
      'cran-jasmine',
      'california',
      'peach-yakult',
      'miami',
      'white-moon',
      'sprite-mint',
      'grapefruit-yakult',
      'screwdriver',
      'mint-tonic',
      'chi-chi',
      'pina-light',
      'pina-duo',
      'cold-peach',
      'grape-fizz',
      'lychee-ice',
      'cuba-libre',
      'pina-colada',
      'mimosa',
      'tequila-sunrise',
      'sea-breeze',
      'moscow-mule',
      'bacardi-cola',
      'spiced-pineapple',
      'coco-pineapple',
      'bombay-tonic',
      'absolut-cola',
      'absolut-cran',
    ]),
  )
  for (const retired of 'peach-oolong orange-sunset jasmine-tonic lime-cola lychee-jasmine grapefruit coconut-pineapple lemon-tea grape-soda orange-oolong lime-jasmine peach-lime'.split(
    ' ',
  ))
    expect(ids).not.toContain(retired)
})

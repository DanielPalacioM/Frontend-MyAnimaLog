import { chooseBubblePlacement } from './tutorial-overlay.component';

describe('tutorial · dónde va la burbuja', () => {
  const area = { height: 700 };
  const spot = (top: number, height: number) => ({ top, left: 20, width: 100, height });

  it('debajo del elemento si cabe, y encima si no cabe abajo', () => {
    expect(chooseBubblePlacement(spot(100, 80), area, 200).placement).toBe('bottom');
    expect(chooseBubblePlacement(spot(520, 80), area, 200).placement).toBe('top');
  });

  it('con una burbuja alta no tapa el elemento: elige el lado donde cabe', () => {
    const r = chooseBubblePlacement(spot(300, 120), area, 240);
    expect(['bottom', 'top']).toContain(r.placement);
    expect(r.maxHeight).toBeNull();
  });

  it('si no cabe entera en ningún lado, usa el lado más amplio y la acorta', () => {
    const r = chooseBubblePlacement(spot(150, 400), { height: 700 }, 320);
    expect(r.maxHeight).not.toBeNull();
    expect(r.maxHeight!).toBeGreaterThanOrEqual(150);
  });

  it('un elemento tan alto como la pantalla deja la burbuja dentro, abajo', () => {
    const r = chooseBubblePlacement(spot(10, 690), { height: 700 }, 250);
    expect(r.placement).toBe('inside');
    expect(r.maxHeight!).toBeLessThanOrEqual(700);
  });
});

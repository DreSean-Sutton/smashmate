import showHideData from '../../util/show-hide-data';

describe('showHideData', () => {
  it('toggles the d-none class on the element with the given id', () => {
    document.body.innerHTML = '<div id="moves"></div>';
    const element = document.getElementById('moves')!;

    showHideData('moves');
    expect(element).toHaveClass('d-none');
    showHideData('moves');
    expect(element).not.toHaveClass('d-none');
  });

  it('does nothing when no element has the id', () => {
    document.body.innerHTML = '';
    expect(() => showHideData('missing')).not.toThrow();
  });
});

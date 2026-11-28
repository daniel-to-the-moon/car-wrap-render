import { fireEvent, render, screen } from '@testing-library/react-native';

import { listPatterns } from '@/features/patterns/library';
import { WrapPicker } from './WrapPicker';

it('selects a pattern or the original finish and reflects the selected item', async () => {
  const patterns = listPatterns();
  const pattern = patterns[0]!;
  const onSelectPattern = jest.fn();
  const props = { patterns, onSelectPattern, finish: 'gloss' as const, onChangeFinish: jest.fn() };
  const view = await render(<WrapPicker {...props} selectedPatternId={null} />);

  expect(screen.getByRole('radio', { name: '原车', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: pattern.name, checked: false }));
  expect(onSelectPattern).toHaveBeenLastCalledWith(pattern.id);

  await view.rerender(<WrapPicker {...props} selectedPatternId={pattern.id} />);
  expect(screen.getByRole('radio', { name: pattern.name, checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: '原车', checked: false }));
  expect(onSelectPattern).toHaveBeenLastCalledWith(null);
});

it('switches between matte and gloss', async () => {
  const onChangeFinish = jest.fn();
  const props = {
    patterns: [],
    selectedPatternId: null,
    onSelectPattern: jest.fn(),
    onChangeFinish,
  };
  const view = await render(<WrapPicker {...props} finish="gloss" />);

  expect(screen.getByRole('radio', { name: '亮光', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: '哑光', checked: false }));
  expect(onChangeFinish).toHaveBeenLastCalledWith('matte');

  await view.rerender(<WrapPicker {...props} finish="matte" />);
  expect(screen.getByRole('radio', { name: '哑光', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: '亮光', checked: false }));
  expect(onChangeFinish).toHaveBeenLastCalledWith('gloss');
});

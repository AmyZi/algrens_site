// components/OutlineFrame.jsx
import '@/styles/OutlineFrame.css';

const DIRECTIONS = {
  'top-left': [-1, -1],
  'top-right': [1, -1],
  'bottom-left': [-1, 1],
  'bottom-right': [1, 1],
};

export default function Surface({
  as: Tag = 'div',
  variant,            // undefined = quiet grouping, 'card' = card shell
  tone = 'light',     // 'light' | 'dark' | 'accent' (only matters for cards)
  outline,            // undefined | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  offset = 24,
  radius,
  padding,
  className = '',
  style,
  children,
  ...rest
}) {
  const [x, y] = DIRECTIONS[outline] ?? [0, 0];


const isToken = typeof tone === 'string' && tone.startsWith('--');

const classes = [
  'surface',
  variant && `surface--${variant}`,
  variant && (isToken ? 'surface--tone-custom' : `surface--tone-${tone}`),
  outline && 'surface--outline',
  className,
].filter(Boolean).join(' ');

return (
  <Tag
    className={classes}
    style={{
      '--surface-x': `${x * offset}px`,
      '--surface-y': `${y * offset}px`,
      ...(isToken && { '--surface-bg': `var(${tone})` }),
      ...(radius != null && { '--surface-radius': `${radius}px` }),
      ...(padding != null && { '--surface-padding': padding }),
      ...style,
    }}
    {...rest}
  >
    {children}
  </Tag>
);
}
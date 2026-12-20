interface ColorSwatchProps {
  color: string;
}

export function ColorSwatch({ color }: ColorSwatchProps) {
  return <span className="color-swatch" style={{ background: color }} />;
}

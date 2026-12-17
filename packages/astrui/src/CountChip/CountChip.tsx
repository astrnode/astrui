export type CountChipProps = {
  value: number;
  max: number;
};
export const CountChip = (props: CountChipProps) => {
  const { value, max } = props;
  return (
    <div className="rounded bg-surface-alt px-2">
      {value > max ? `${max}+` : value}
    </div>
  );
};

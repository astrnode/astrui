export type LabelProps = {
  title: React.ReactNode;
  value: React.ReactNode;
};

export const Label = (props: LabelProps) => {
  return (
    <div className="flex flex-col rounded p-1 text-txt hover:bg-surface-alt">
      <div className="text-sm text-txt/60">{props.title}</div>
      <div className="">{props.value}</div>
    </div>
  );
};

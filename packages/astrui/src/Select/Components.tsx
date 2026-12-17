import type {
  GroupBase,
  GroupHeadingProps,
  IndicatorsContainerProps,
  ClearIndicatorProps,
  DropdownIndicatorProps,
  MenuProps,
} from "react-select";
import type { MultiValueRemoveProps } from "react-select";
import type { OptionProps } from "react-select";
import { MenuItem } from "../MenuItem/MenuItem.js";
import type { ValueContainerProps } from "react-select";
import { components, type ControlProps } from "react-select";
import { cn } from "../internal/cn.js";

const Control = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: ControlProps<Option, IsMulti, Group>,
) => (
  <div
    className={cn(
      "rounded bg-surface-alt px-2",
      props.isDisabled && "opacity-60",
    )}
  >
    <components.Control {...props} />
  </div>
);

const IndicatorsContainer = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: IndicatorsContainerProps<Option, IsMulti, Group>,
) => {
  return <components.IndicatorsContainer {...props} />;
};

const indicatorClassName =
  "cursor-pointer rounded p-1 text-txt hover:bg-surface-active";

const ClearIndicator = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: ClearIndicatorProps<Option, IsMulti, Group>,
) => (
  <components.ClearIndicator
    {...props}
    className={indicatorClassName}
    innerProps={{
      ...props.innerProps,
      "aria-label": "Clear selection",
      "aria-hidden": false,
      role: "button",
    }}
  />
);

const DropdownIndicator = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: DropdownIndicatorProps<Option, IsMulti, Group>,
) => (
  <components.DropdownIndicator
    {...props}
    className={indicatorClassName}
    innerProps={{
      ...props.innerProps,
      "aria-label": "Toggle options",
      "aria-hidden": false,
      role: "button",
    }}
  />
);

const GroupHeading = (props: GroupHeadingProps<any>) => {
  const { children } = props;
  return (
    <div className="cursor-default">
      <div>{children}</div>
    </div>
  );
};

const Option = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: OptionProps<Option, IsMulti, Group>,
) => {
  const { data, innerRef, innerProps } = props;

  return (
    // override for the time being, react select expect a div and I am usng a button
    <MenuItem compact ref={innerRef as any} {...(innerProps as any)}>
      {(data as any).label}
    </MenuItem>
  );
};

const ValueContainer = ({ children, innerProps }: ValueContainerProps<any>) => (
  <div
    {...innerProps}
    className="flex min-w-0 max-w-full flex-row flex-wrap gap-2 overflow-hidden"
  >
    {children}
  </div>
);

const MultiValueRemove = (props: MultiValueRemoveProps<any>) => {
  const { innerProps, selectProps } = props;

  if (!selectProps.menuIsOpen) return null;

  return (
    <div
      {...innerProps}
      className="flex cursor-pointer items-center justify-center rounded-e hover:text-slate-300"
      style={{
        backgroundColor: props.data.color,
      }}
    >
      <span aria-hidden="true" className="text-lg leading-none">×</span>
    </div>
  );
};

const Menu = <
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  props: MenuProps<Option, IsMulti, Group>,
) => {
  return (
    <components.Menu<Option, IsMulti, Group>
      {...props}
      className="z-[9999] rounded p-2"
    >
      {props.children}
    </components.Menu>
  );
};

export const SelectComponents = {
  Control,
  IndicatorsContainer,
  ClearIndicator,
  DropdownIndicator,
  Option,
  ValueContainer,
  MultiValueRemove,
  Menu,
};

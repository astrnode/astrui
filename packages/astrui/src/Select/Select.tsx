import type {
  GroupBase,
  Props,
  SelectInstance,
} from "react-select";
import CreatableEntry, {
  type CreatableProps,
} from "react-select/creatable";
import type { Ref } from "react";
import { SelectComponents } from "./Components.js";

// Native ESM exposes react-select's CommonJS entry as a default-export wrapper.
const ReactCreatableSelect =
  (CreatableEntry as typeof CreatableEntry & { default?: typeof CreatableEntry })
    .default ?? CreatableEntry;

function withSelectDefaults<
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(props: Props<Option, IsMulti, Group>): Props<Option, IsMulti, Group> {
  const { components, ...rest } = props;

  return {
    classNames: {
      container: () => "w-full text-left",
      input: () => "min-w-0 cursor-pointer",
      menu: () => "bg-surface-default shadow-xl",
      menuPortal: () => "z-[1400]",
      singleValue: () => "flex min-w-0 max-w-full overflow-hidden",
      valueContainer: () => "flex min-w-0 max-w-full flex-row overflow-hidden",
    },
    unstyled: true,
    isClearable: false,
    components: {
      Control: SelectComponents.Control,
      Option: SelectComponents.Option,
      IndicatorsContainer: SelectComponents.IndicatorsContainer,
      ClearIndicator: SelectComponents.ClearIndicator,
      DropdownIndicator: SelectComponents.DropdownIndicator,
      Menu: SelectComponents.Menu,
      ValueContainer: SelectComponents.ValueContainer,
      ...components,
    },
    ...rest,
  };
}

export type SelectProps<
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
> = CreatableProps<Option, IsMulti, Group> & {
  creatable?: boolean;
  ref?: Ref<SelectInstance<Option, IsMulti, Group>>;
};

const rejectNewOption = () => false;

export function Select<
  Option,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>({
  creatable = false,
  isValidNewOption,
  ref,
  ...props
}: SelectProps<Option, IsMulti, Group>) {
  return (
    <ReactCreatableSelect
      {...props}
      {...withSelectDefaults<Option, IsMulti, Group>(props)}
      isValidNewOption={creatable ? isValidNewOption : rejectNewOption}
      ref={ref}
    />
  );
}

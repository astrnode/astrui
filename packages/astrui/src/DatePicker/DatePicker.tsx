import ReactDatePicker, { type DatePickerProps } from "react-datepicker";

// Bundlers that use react-datepicker's UMD browser entry may wrap its default export.
const DatePickerComponent =
  (
    ReactDatePicker as typeof ReactDatePicker & {
      default?: typeof ReactDatePicker;
    }
  ).default ?? ReactDatePicker;

export const DatePicker = (props: DatePickerProps) => {
  return <DatePickerComponent {...props} />;
};

export type { DatePickerProps };

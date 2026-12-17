import { createContext, useContext } from "react";
import invariant from "tiny-invariant";

export const ModalContext = createContext<{
  open: boolean;
  onClose?: () => void;
}>({
  open: false,
  onClose: () => {},
});

export const useModalContext = () => {
  const context = useContext(ModalContext);
  invariant(context, "useModal must be used within a ModalProvider");
  return context;
};

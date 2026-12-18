import { ReactNode, useState, useId } from "react";
import { Form, FormInstance, Modal } from "antd";
import { ApiResponse } from "../types/api";
import { useIsMobile } from "./responsive";
import { showApiErrors } from "./apiErrors";
import { useTranslation } from "react-i18next";

export interface FormModalProps<V> {
  open: boolean;
  title: string;
  form: FormInstance<V>;
  onCancel: () => void;
  // saves the values; the modal stays open until the API answers ok
  onFinish: (values: V) => Promise<ApiResponse<unknown> | void>;
  okText?: string;
  // wide forms (offers, packages) use more of the screen
  size?: "md" | "lg";
  children: ReactNode;
}

// The modal of every form: as wide as the screen allows, the fields in two
// columns on wide screens (a Form.Item with className="span-2" takes both),
// and it closes only when the API accepts the data; otherwise it keeps what
// the user typed and marks the fields the API rejected.
function FormModal<V>({
  open,
  title,
  form,
  onCancel,
  onFinish,
  okText,
  size = "md",
  children,
}: FormModalProps<V>) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [saving, setSaving] = useState(false);
  // the modals are rendered closed too (forceRender): a name of its own
  // prefixes the ids of the fields, so two forms never share them
  const name = useId();

  const submit = async (values: V) => {
    setSaving(true);
    try {
      const response = await onFinish(values);
      if (response && !response.ok) showApiErrors(form, response);
    } finally {
      setSaving(false);
    }
  };

  const width = isMobile
    ? "100%"
    : size === "lg"
      ? "min(1040px, 94vw)"
      : "min(760px, 92vw)";

  return (
    <Modal
      open={open}
      title={title}
      width={width}
      className={`form-modal ${isMobile ? "form-modal-mobile" : ""}`}
      onCancel={onCancel}
      onOk={form.submit}
      okText={okText ?? t("actions.save")}
      okButtonProps={{ loading: saving }}
      forceRender
    >
      <Form
        name={name}
        layout="vertical"
        form={form}
        onFinish={submit}
        className="form-grid"
        requiredMark="optional"
        scrollToFirstError
      >
        {children}
      </Form>
    </Modal>
  );
}

export default FormModal;

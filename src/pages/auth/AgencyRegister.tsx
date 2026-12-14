import { Form, Input, Button, Typography, InputNumber } from "antd";
import AuthHeader from "./AuthHeader";
import { AccountKind, PasswordFields } from "./AuthFields";
import { AgencyRegisterForm, User } from "../../types/auth";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import { showApiErrors } from "../../common/apiErrors";

const AgencyRegister = () => {
  const { login } = useContext(UserContext);
  const { registerAgency } = authService();
  const navigate = useNavigate();
  const [form] = Form.useForm<AgencyRegisterForm>();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: AgencyRegisterForm) => {
    setLoading(true);
    registerAgency(values)
      .then((response: ApiResponse<User>) => {
        if (response.ok) {
          login(response.value!);
          navigate("/agency/ticket");
        } else showApiErrors(form, response);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-box auth-box-wide">
      <AuthHeader />
      <AccountKind value="agency" />

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        scrollToFirstError
      >
        <fieldset className="auth-section">
          <legend>Your agency</legend>
          <Form.Item
            name="nameAgency"
            label="Name of the agency"
            rules={[
              { required: true, message: "Introduce the name of the agency" },
            ]}
          >
            <Input autoComplete="organization" placeholder="Caribe Tours" />
          </Form.Item>
          <div className="auth-pair">
            <Form.Item
              name="address"
              label="Address"
              rules={[
                { required: true, message: "Introduce the address" },
                {
                  max: 300,
                  message: "The address can have up to 300 characters",
                },
              ]}
            >
              <Input
                autoComplete="street-address"
                placeholder="23 and L, Vedado, Havana"
              />
            </Form.Item>
            <Form.Item
              name="faxNumber"
              label="Fax number"
              rules={[
                { required: true, message: "Introduce the fax number" },
                {
                  type: "number",
                  min: 1,
                  message: "The fax number must be greater than 0",
                },
              ]}
            >
              <InputNumber
                placeholder="78327000"
                min={1}
                precision={0}
                controls={false}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>
        </fieldset>

        <fieldset className="auth-section">
          <legend>Your account</legend>
          <Typography.Paragraph type="secondary" className="auth-hint">
            You will be the administrator of the agency: you can add employees
            and managers later.
          </Typography.Paragraph>
          <div className="auth-pair">
            <Form.Item
              name="name"
              label="Your name"
              rules={[{ required: true, message: "Introduce your name" }]}
            >
              <Input autoComplete="name" placeholder="Ana García" />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Introduce your email" },
                { type: "email", message: "That is not a valid email" },
              ]}
            >
              <Input autoComplete="email" placeholder="you@agency.com" />
            </Form.Item>
            <PasswordFields />
          </div>
        </fieldset>

        <Button
          htmlType="submit"
          type="primary"
          size="large"
          block
          loading={loading}
        >
          Register the agency
        </Button>
      </Form>

      <div className="auth-links">
        <span>
          <Typography.Text type="secondary">
            Already have an account?
          </Typography.Text>{" "}
          <Link to="/auth/login">Log in</Link>
        </span>
      </div>
    </div>
  );
};

export default AgencyRegister;

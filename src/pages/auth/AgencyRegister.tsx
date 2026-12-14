import {
  MailOutlined,
  UserOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  HomeOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Typography,
  message,
} from "antd";
import AuthHeader from "./AuthHeader";
import { AgencyRegisterForm, User } from "../../types/auth";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import MySpin from "../../layout/MySpin";

const AgencyRegister = () => {
  const { login } = useContext(UserContext);
  const { registerAgency } = authService();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: AgencyRegisterForm) => {
    setLoading(true);
    registerAgency(values)
      .then((response: ApiResponse<User>) => {
        if (response.ok) {
          login(response.value!);
          navigate("/");
        } else message.error(response.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="auth-box">
      <MySpin loading={loading} />
      <AuthHeader />

      <Form onFinish={onFinish}>
        <Form.Item
          name="email"
          rules={[
            {
              required: true,
              message: "Please introduce the email",
              type: "email",
            },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="Introduce the email" />
        </Form.Item>
        <Form.Item
          name="name"
          rules={[{ required: true, message: "Please introduce the name" }]}
        >
          <Input prefix={<UserOutlined />} placeholder="Introduce the name" />
        </Form.Item>
        <Form.Item
          name="nameAgency"
          rules={[
            { required: true, message: "Please introduce the name of agency" },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Introduce the user name of agency"
          />
        </Form.Item>
        <Form.Item
          name="password"
          rules={[
            { required: true, message: "Please introduce your password" },
            {
              validator(_, value: string) {
                if (value && value.length < 6)
                  return Promise.reject(
                    new Error(
                      "The password must have at least 6 characters"
                    )
                  );
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            prefix={<LockOutlined />}
            type="password"
            placeholder="Introduce your password"
          />
        </Form.Item>

        <Form.Item
          name="confirm"
          rules={[
            {
              required: true,
              message: "Please confirm your password",
            },
            ({ getFieldValue }) => ({
              validator(_, value: string) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error("The two passwords that you entered do not match")
                );
              },
            }),
          ]}
        >
          <Input
            prefix={<EyeInvisibleOutlined />}
            type="password"
            placeholder="Confirm your password"
          />
        </Form.Item>
        <Form.Item
          name="address"
          rules={[
            { required: true, message: "Please introduce the address" },
            { max: 300, message: "The address can have up to 300 characters" },
          ]}
        >
          <Input
            prefix={<HomeOutlined />}
            placeholder="Introduce the address of the agency"
          />
        </Form.Item>
        <Form.Item
          name="faxNumber"
          rules={[
            { required: true, message: "Please introduce the fax number" },
            {
              type: "number",
              min: 1,
              message: "The fax number must be greater than 0",
            },
          ]}
        >
          <InputNumber
            prefix={<InboxOutlined />}
            placeholder="Introduce the fax number"
            min={1}
            precision={0}
            controls={false}
            style={{ width: "100%" }}
          />
        </Form.Item>

        <Form.Item>
          <div className="center-content">
            <Button htmlType="submit" type="primary" className="auth-btn">
              Create Account
            </Button>
          </div>
        </Form.Item>
      </Form>

      <div className="center-content">
        <Typography.Paragraph>
          <Typography.Text>Already have an account? </Typography.Text>
          <Link to="/auth/login">Login.</Link>
        </Typography.Paragraph>
      </div>
    </div>
  );
};

export default AgencyRegister;

import { Alert, Button, Card, Form, Input } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Credential } from "../../types/types";
import { login, logout, self } from "../../http/api";
import { useAuthStore, type User } from "../../store";
import { usePermission } from "../../hooks/usePermission";

const getSelf = async (): Promise<User> => {
  const { data } = await self();
  return data;
};

const LoginPage = () => {
  const queryClient = useQueryClient();
  const { setUser, logout: clearUser } = useAuthStore();
  const { isAllowed } = usePermission();

  const { mutate, isPending, isError, error } = useMutation({
    mutationKey: ["login"],
    mutationFn: async (credentials: Credential) => {
      await login(credentials);
      const user = await getSelf();

      if (!isAllowed(user)) {
        await logout();
        clearUser();
        queryClient.removeQueries({ queryKey: ["self"] });
        throw new Error("You are not authorized to access the admin dashboard.");
      }

      return user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["self"], user);
      setUser(user);
    },
  });

  return (
    <main className="admin-login">
      <div className="admin-login-inner">
        <span className="admin-brand">Papa Pizza</span>
        <Card>
          <h1>Sign in</h1>
          <Form layout="vertical" onFinish={(values) => mutate({email: values.email, password: values.password})}>
            {isError && <Alert style={{marginBottom: 16}} type="error" title={error.message} />}
            <Form.Item name="email" label="Email" rules={[{required: true, type: "email"}]}>
              <Input prefix={<UserOutlined />} autoComplete="username" placeholder="you@example.com" />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{required: true}]}>
              <Input.Password prefix={<LockOutlined />} autoComplete="current-password" placeholder="Password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={isPending}>Log in</Button>
          </Form>
        </Card>
      </div>
    </main>
  );
};

export default LoginPage;

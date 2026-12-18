import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store";
import { Avatar, Badge, Button, Drawer, Dropdown, Layout, Menu, Space, message } from "antd";
import { Header, Content } from "antd/es/layout/layout";
import Sider from "antd/es/layout/Sider";
import { useState } from "react";
import BasketIcon from "../components/icons/BasketIcon";
import GiftIcon from "../components/icons/GiftIcon";
import FoodIcon from "../components/icons/FoodIcon";
import Home from "../components/icons/Home";
import Icon, { MenuUnfoldOutlined } from "@ant-design/icons";
import UserIcon from "../components/icons/UserIcon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../http/api";

const getMenuItems = (role: string) => {
  const baseItems = [
  {
    key: "/",
    icon: <Icon component={Home} />,
    label: <NavLink to={`/`} >Home</NavLink>, 
  },
    {
        key: '/products',
        icon: <Icon component={BasketIcon} />,
        label: <NavLink to="/products">Products</NavLink>,
    },
     {
            key: '/orders',
            icon: <Icon component={BasketIcon} />,
            label: <NavLink to="/orders">Orders</NavLink>,
        },
    {
        key: '/promos',
        icon: <Icon component={GiftIcon} />,
        label: <NavLink to="/promos">Promos</NavLink>,
    },
  ];

  if(role === "admin"){
    const menus =  [...baseItems];
    menus.splice(1,0,{
      key: "/users",
      icon: <Icon component={UserIcon} />,
      label: <NavLink to={"/users"}>Users</NavLink>
    })
    menus.splice(2,0, {
        key: '/restaurants',
        icon: <Icon component={FoodIcon} />,
        label: <NavLink to="/restaurants">Restaurants</NavLink>,
    })
     
  return menus;
  }
  return baseItems;
}

const Dashboard = () => {
  const location = useLocation()
  const queryClient = useQueryClient()
  const [messages, messagesHolder] = message.useMessage()

  const {logout: logoutFromStore  } = useAuthStore()

    const { mutate: logoutMutate } = useMutation({
    mutationKey: ["logout"],
    mutationFn: logout,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      logoutFromStore();
      return;
    },
    onError: () => { void messages.error("Sign out failed. Please retry."); },
  });

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { user } = useAuthStore()
  if (user === null) {
    return <Navigate to={`/auth/login?returnTo=${encodeURIComponent(location.pathname + location.search + location.hash)}`} replace={true} />;
  }
  
  const items = getMenuItems(user.role)

  const active = "/" + (location.pathname.split("/")[1] ?? "")
  const initials = (user.firstName[0] ?? "") + (user.lastName[0] ?? "")

  const sidebarMenu = (
    <Menu theme="light" selectedKeys={[active]} mode="inline" items={items} onClick={() => setMobileDrawerOpen(false)} />
  )

  return (
    <Layout className="admin-shell">
      {messagesHolder}
      <Sider className="admin-sidebar" width={216} theme="light" breakpoint="lg" collapsedWidth={0}
        collapsed={collapsed} trigger={null} onBreakpoint={(broken) => {
          setIsMobile(broken)
          setCollapsed(broken)
          if (!broken) setMobileDrawerOpen(false)
        }}>
        <NavLink to="/" className="admin-brand admin-nav-brand">Papa Pizza</NavLink>
        {sidebarMenu}
      </Sider>
      {isMobile && <Drawer title="Papa Pizza" className="admin-drawer" placement="left" open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)} size={260} styles={{body: {padding: 0}}}>
        {sidebarMenu}
      </Drawer>}
      <Layout className="admin-column">
        <Header className="admin-header">
          <Space>
            {isMobile && <Button type="text" aria-label="Open navigation" icon={<MenuUnfoldOutlined />}
              onClick={() => setMobileDrawerOpen(true)} />}
            <Badge text={user.role === "admin" ? "Administration" : user.tenant?.name ?? "Restaurant manager"} status="processing" />
          </Space>
          <Dropdown trigger={["click"]} menu={{items: [{key: "logout",label: "Sign out",onClick: () => logoutMutate()}]}} placement="bottomRight">
            <Button type="text" aria-label="Account menu" icon={<Avatar size="small" style={{background: "#f2ded4", color: "#943323"}}>{initials.toUpperCase()}</Avatar>} />
          </Dropdown>
        </Header>
        <Content className="admin-content"><Outlet /></Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;

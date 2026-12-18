import { Card, Col, Row, Typography } from "antd";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store";

const sections = [
  { title: "Orders", path: "/orders", detail: "Review orders and update delivery status." },
  { title: "Products", path: "/products", detail: "Update menu items, prices, and availability." },
  { title: "Promos", path: "/promos", detail: "Manage discounts and coupon codes." },
  { title: "Restaurants", path: "/restaurants", detail: "Manage your restaurant locations.", admin: true },
  { title: "Users", path: "/users", detail: "Manage staff accounts.", admin: true },
];

export default function HomePage() {
  const user = useAuthStore(state => state.user);
  if (!user) return null;
  return <section className="admin-home">
    <Typography.Title level={1}>Welcome, {user.firstName}.</Typography.Title>
    <Typography.Text type="secondary">Manage your Papa Pizza storefront.</Typography.Text>
    <Row gutter={[16,16]}>{sections.filter(item => !item.admin || user.role === "admin").map(item =>
      <Col xs={24} sm={12} xl={8} key={item.path}>
        <Card title={<Link to={item.path}>{item.title}</Link>}>
          <Typography.Text type="secondary">{item.detail}</Typography.Text>
        </Card>
      </Col>)}</Row>
  </section>;
}

import { Alert, Breadcrumb, Button, Descriptions, Flex, Grid, message, Space, Table, Tag, Typography } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getOrders } from '../../http/api';
import { format } from 'date-fns';
import { OrderEvents, PaymentMode, PaymentStatus, type Order } from '../../types/types';
import { colorMapping } from '../../constants';
import { useEffect } from 'react';
import socket from '../../lib/socket';
import { useAuthStore } from '../../store';

const Orders = () => {
    const queryClient = useQueryClient()
    const {user} = useAuthStore()

    const [messageApi, contextHolder] = message.useMessage()

    const tenantId = user?.tenant?.id;
    useEffect(() => {
        if (!tenantId) return;
        const join = () => socket.emit("join", { tenantId });
        const refresh = (event: { event_type: OrderEvents; data: Order }) => {
            void queryClient.invalidateQueries({ queryKey: ["orders", tenantId] });
            if (
                (event.event_type === OrderEvents.ORDER_CREATE && event.data.paymentMode === PaymentMode.CASH) ||
                (event.event_type === OrderEvents.PAYMENT_STATUS_UPDATE &&
                 event.data.paymentStatus === PaymentStatus.PAID && event.data.paymentMode === PaymentMode.CARD)
            ) void messageApi.success("New order received.");
        };
        socket.on("connect", join);
        socket.on("order-update", refresh);
        if (socket.connected) join();
        else socket.connect();
        return () => {
            socket.off("connect", join);
            socket.off("order-update", refresh);
            socket.disconnect();
        };
    }, [tenantId, messageApi, queryClient]);

    const screens = Grid.useBreakpoint();
    const isMobile = !screens.md;
    const { data: orders, isFetching, isError, refetch } = useQuery({
        queryKey: ["orders", tenantId],
        queryFn: () => {
            const params = new URLSearchParams();
            if (tenantId) params.set("tenantId", String(tenantId));
            return getOrders(params.toString()).then(res => res.data);
        },
    });

    const columns = [
        ...(isMobile
            ? []
            : [
                  {
                      title: 'Order ID',
                      dataIndex: '_id',
                      key: '_id',
                      render: (_text: string, record: Order) => {
                          return <Typography.Text>{record._id}</Typography.Text>;
                      },
                  },
                  {
                      title: 'Address',
                      dataIndex: 'address',
                      key: 'address',
                      render: (_text: string, record: Order) => {
                          return <Typography.Text>{record.address}</Typography.Text>;
                      },
                  },
                  {
                      title: 'Comment',
                      dataIndex: 'comment',
                      key: 'comment',
                      render: (_text: string, record: Order) => {
                          return <Typography.Text>{record?.comment}</Typography.Text>;
                      },
                  },
                  {
                      title: 'Payment Mode',
                      dataIndex: 'paymentMode',
                      key: 'paymentMode',
                      render: (_text: string, record: Order) => {
                          return <Typography.Text style={{ textTransform: 'capitalize' }}>{record.paymentMode}</Typography.Text>;
                      },
                  },
                  {
                      title: 'Status',
                      dataIndex: 'orderStatus',
                      key: 'orderStatus',
                      render: (_: boolean, record: Order) => {
                          return (
                              <Tag variant="outlined" color={colorMapping[record.orderStatus]} style={{ whiteSpace: 'nowrap' }}>
                                  {record.orderStatus.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                              </Tag>
                          );
                      },
                  },
                  {
                      title: 'CreatedAt',
                      dataIndex: 'createdAt',
                      key: 'createdAt',
                      render: (text: string) => {
                          return (
                              <Typography.Text>
                                  {format(new Date(text), 'dd/MM/yyyy HH:mm')}
                              </Typography.Text>
                          );
                      },
                  },
              ]),
        {
            title: 'Customer',
            dataIndex: 'customerId',
            key: 'customerId._id',
            render: (_text: string, record: Order) => {
                if (!record.customerId) return '';
                return (
                    <Typography.Text>
                        {record.customerId.firstName + ' ' + record.customerId.lastName}
                    </Typography.Text>
                );
            },
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            render: (text: string) => {
                return <Typography.Text>₹{text}</Typography.Text>;
            },
        },
        {
            title: 'Actions',
            render: (_: string, record: Order) => {
                return (
                    <Link to={`/orders/${record._id}`}>
                        <Button type="link">Edit</Button>
                    </Link>
                );
            },
        },
    ];

    return (
        <>
        {contextHolder}
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
            <Flex justify="space-between">
                <Breadcrumb
                    separator={<RightOutlined />}
                    items={[{ title: <Link to="/">Dashboard</Link> }, { title: 'Orders' }]}
                />
            </Flex>

            {isError && <Alert type="error" title="Orders could not load" action={<Button onClick={() => void refetch()}>Retry</Button>} />}
            <Table
                loading={isFetching}
                scroll={{ x: "max-content" }}
                columns={columns}
                rowKey={'_id'}
                dataSource={orders}
                size={isMobile ? 'small' : 'middle'}
                expandable={
                    isMobile
                        ? {
                              expandedRowRender: (record: Order) => (
                                  <Descriptions size="small" column={1} bordered>
                                      <Descriptions.Item label="Order ID">
                                          {record._id}
                                      </Descriptions.Item>
                                      <Descriptions.Item label="Address">
                                          {record.address}
                                      </Descriptions.Item>
                                      {record?.comment && (
                                          <Descriptions.Item label="Comment">
                                              {record.comment}
                                          </Descriptions.Item>
                                      )}
                                      <Descriptions.Item label="Payment Mode">
                                          {record.paymentMode}
                                      </Descriptions.Item>
                                      <Descriptions.Item label="Status">
                                          <Tag variant="outlined" color={colorMapping[record.orderStatus]} style={{ whiteSpace: 'nowrap' }}>
                                              {record.orderStatus.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                                          </Tag>
                                      </Descriptions.Item>
                                      <Descriptions.Item label="CreatedAt">
                                          {format(new Date(record.createdAt), 'dd/MM/yyyy HH:mm')}
                                      </Descriptions.Item>
                                  </Descriptions>
                              ),
                              rowExpandable: () => true,
                          }
                        : undefined
                }
            />
        </Space>
        </>
    );
};

export default Orders;
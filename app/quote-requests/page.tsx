"use client";

import React, { useState } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Card,
  Empty,
  Popconfirm,
  Modal,
  Descriptions,
  Input,
  Select,
  Typography,
  Tooltip,
  Breakpoint,
} from "antd";
import dayjs from "dayjs";
import {
  DeleteOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import {
  useGetQuoteRequestsQuery,
  useUpdateQuoteRequestStatusMutation,
  useDeleteQuoteRequestMutation,
} from "../../services/quoteRequestApi";
import { toast } from "sonner";

interface QuoteRequest {
  _id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  description: string;
  budget: string;
  timeline: string;
  status: "new" | "reviewed" | "quoted" | "closed";
  files: string[];
  createdAt: string;
}

const { Title, Text } = Typography;

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewed: "Reviewed",
  quoted: "Quoted",
  closed: "Closed",
};

const STATUS_COLORS: Record<string, string> = {
  new: "blue",
  reviewed: "blue",
  quoted: "green",
  closed: "default",
};

export default function QuoteRequestsPage() {
  const { data, isLoading } = useGetQuoteRequestsQuery();
  const [updateStatus] = useUpdateQuoteRequestStatusMutation();
  const [deleteQuote] = useDeleteQuoteRequestMutation();

  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const quotes: QuoteRequest[] = Array.isArray(data) ? data : data?.data || [];

  const filteredQuotes = quotes.filter((quote) => {
    const matchesSearch =
      quote.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.projectType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? quote.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(`Status updated to ${STATUS_LABELS[status] || status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteQuote = async (id: string) => {
    try {
      await deleteQuote(id).unwrap();
      toast.success("Quote request deleted successfully");
    } catch {
      toast.error("Failed to delete quote request");
    }
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      responsive: ["md"] as Breakpoint[],
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      responsive: ["md"] as Breakpoint[],
    },
    {
      title: "Project Type",
      dataIndex: "projectType",
      key: "projectType",
      render: (text: string) => (
        <Tooltip title={text}>
          <Text ellipsis className="max-w-[150px]!">{text}</Text>
        </Tooltip>
      ),
    },
    {
      title: "Timeline",
      dataIndex: "timeline",
      key: "timeline",
      responsive: ["lg"] as Breakpoint[],
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: QuoteRequest["status"]) => {
        const color = STATUS_COLORS[status] || "default";
        return <Tag color={color}>{STATUS_LABELS[status] || status}</Tag>;
      },
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => dayjs(date).format("DD/MM/YYYY HH:mm"),
      responsive: ["lg"] as Breakpoint[],
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: QuoteRequest) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedQuote(record);
                setModalOpen(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Mark as Reviewed">
            <Button
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleUpdateStatus(record._id, "reviewed");
              }}
            />
          </Tooltip>
          <Tooltip title="Mark as Quoted">
            <Button
              size="small"
              icon={<ClockCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleUpdateStatus(record._id, "quoted");
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete quote request?"
            description="This action cannot be undone."
            okText="Yes, delete"
            cancelText="Cancel"
            onConfirm={(e) => {
              e?.stopPropagation();
              handleDeleteQuote(record._id);
            }}
          >
            <Tooltip title="Delete">
              <Button danger size="small" icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div
      className="min-h-screen p-6 sm:p-10 flex items-start justify-center"
      style={{
        backgroundImage: "url('/backgrounds/lead-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Card
        variant="borderless"
        className="w-full max-w-6xl shadow-2xl rounded-2xl bg-white/95 backdrop-blur-md"
      >
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
          <Title
            level={2}
            className="mb-4! sm:mb-0! font-bold! text-center sm:text-left"
          >
            📋 Quote Requests
          </Title>
          <Space wrap size="large">
            <Input.Search
              placeholder="Search by name, email, or project type"
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%", maxWidth: 300 }}
              allowClear
            />
            <Select
              placeholder="Filter by status"
              onChange={(value) => setStatusFilter(value)}
              style={{ width: "100%", minWidth: 180 }}
              allowClear
            >
              <Select.Option value="new">New</Select.Option>
              <Select.Option value="reviewed">Reviewed</Select.Option>
              <Select.Option value="quoted">Quoted</Select.Option>
              <Select.Option value="closed">Closed</Select.Option>
            </Select>
          </Space>
        </div>
        <Table
          rowKey="_id"
          loading={isLoading}
          columns={columns}
          dataSource={filteredQuotes}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{
            emptyText: (
              <Empty
                description="No quote requests yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ),
          }}
          className="quote-requests-table"
        />
      </Card>

      {/* Modal for Quote Request Details */}
      <Modal
        title={<span className="font-bold">📋 Quote Request Details</span>}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setModalOpen(false)}>
            Close
          </Button>,
        ]}
      >
        {selectedQuote && (
          <Descriptions bordered column={1} size="small" className="mt-4">
            <Descriptions.Item label="Name">
              {selectedQuote.name}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {selectedQuote.email}
            </Descriptions.Item>
            <Descriptions.Item label="Phone">
              {selectedQuote.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Project Type">
              {selectedQuote.projectType}
            </Descriptions.Item>
            <Descriptions.Item label="Budget">
              {selectedQuote.budget || "Not specified"}
            </Descriptions.Item>
            <Descriptions.Item label="Timeline">
              {selectedQuote.timeline || "Not specified"}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              <div style={{ whiteSpace: "pre-wrap" }}>
                {selectedQuote.description}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={STATUS_COLORS[selectedQuote.status] || "default"}>
                {STATUS_LABELS[selectedQuote.status] || selectedQuote.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Files">
              {selectedQuote.files.length > 0 ? (
                <div className="space-y-1">
                  {selectedQuote.files.map((file, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <EyeOutlined className="w-4 h-4 text-gray-400" />
                      <a
                        href={file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline break-all"
                      >
                        File {idx + 1}
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-gray-400">No files attached</span>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Date">
              {dayjs(selectedQuote.createdAt).format("DD/MM/YYYY HH:mm")}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
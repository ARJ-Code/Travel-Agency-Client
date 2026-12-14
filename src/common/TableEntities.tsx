import { Button, Col, Form, Input, Row, Select, Table, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import Title from "antd/es/typography/Title";
import { useEffect, useState, useRef } from "react";
import { PrinterOutlined, UndoOutlined } from "@ant-design/icons";
import React, { forwardRef, useImperativeHandle } from "react";
import { FilterItem } from "./FilterSearch";
import { useReactToPrint } from "react-to-print";
import PrintDocument from "./PrintDocumnet";
import { useIsMobile } from "./responsive";

export interface TableEntitiesRef {
  reset: () => void;
  reload: () => void;
}

export interface TableEntitiesProps<T> {
  title: string;
  loading: boolean;
  load: (
    filters: Record<string, any>,
    search: string,
    setDataValue: (data: T[]) => void
  ) => void;
  columns: ColumnsType<T>;
  filters?: FilterItem[];
  footer?: () => React.ReactNode;
}

const TableEntities = <T extends object>(
  {
    load,
    columns,
    title,
    loading,
    footer,
    filters = [],
  }: TableEntitiesProps<T>,
  ref?: React.Ref<TableEntitiesRef>
) => {
  const [search, setSearch] = useState<string>("");
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const [dataValue, setDataValue] = useState<T[]>([]);
  const [form] = Form.useForm();

  const isMobile = useIsMobile();
  const componentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef: componentRef });

  const reset = () => {
    setSearch("");
    setFilterValues({});
    form.resetFields();
  };

  useImperativeHandle(ref, () => ({
    reset: reset,
    reload: () => load(filterValues, search, setDataValue),
  }));

  useEffect(() => {
    load(filterValues, search, setDataValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterValues]);

  return (
    <>
      <Row justify="space-between" align="middle" gutter={[8, 8]}>
        <Col>
          <Typography>
            <Title level={3} style={{ margin: 0 }}>
              {title}
            </Title>
          </Typography>
        </Col>
        <Col className="table-header-controls">
          <Form form={form}>
            <Row gutter={[8, 0]} wrap>
              {filters.map((f, idx) => (
                <Col key={idx} className="table-header-filter">
                  <Form.Item name={idx}>
                    <Select
                      onChange={(e) => {
                        const params = { ...filterValues };
                        const key = f.key ?? f.name.toLowerCase();

                        if (e) params[key] = e;
                        else delete params[key];

                        setFilterValues(params);
                      }}
                      style={isMobile ? { width: "100%" } : f.styles}
                      showSearch={f.search}
                      filterOption={(input, option) =>
                        (option?.label
                          ?.toString()
                          ?.toLowerCase()
                          ?.indexOf(input.toLowerCase()) ?? -1) >= 0
                      }
                      allowClear
                      options={f.options}
                      placeholder={f.name}
                    />
                  </Form.Item>
                </Col>
              ))}
              <Col flex="auto">
                <Form.Item name="search">
                  <Input.Search
                    placeholder="Search"
                    onSearch={(v) => setSearch(v)}
                  />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item>
                  <Button
                    disabled={loading}
                    onClick={reset}
                    aria-label="Reset filters"
                    icon={<UndoOutlined />}
                  />
                </Form.Item>
              </Col>
              <Col>
                <Button
                  type="primary"
                  onClick={() => print()}
                  icon={<PrinterOutlined />}
                >
                  {!isMobile && "Print"}
                </Button>
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <div ref={componentRef}>
            <PrintDocument
              node={
                <>
                  <Table
                    loading={loading}
                    pagination={false}
                    rowKey="id"
                    size={isMobile ? "small" : "middle"}
                    scroll={{ x: "max-content" }}
                    dataSource={dataValue}
                    columns={columns}
                  ></Table>

                  {footer && <div className="mt-5">{footer()}</div>}
                </>
              }
              title={title}
            />
          </div>
        </Col>
      </Row>
    </>
  );
};

export default forwardRef(TableEntities);

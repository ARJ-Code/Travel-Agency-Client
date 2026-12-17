import { Button, Col, Form, Input, Row, Select, Table, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import Title from "antd/es/typography/Title";
import { useEffect, useState, useRef, useEffectEvent } from "react";
import { PrinterOutlined, UndoOutlined } from "@ant-design/icons";
import React, { forwardRef, useImperativeHandle } from "react";
import { FilterItem } from "./FilterSearch";
import { useReactToPrint } from "react-to-print";
import PrintDocument from "./PrintDocument";
import { useIsMobile } from "./responsive";
import { PAGE_SIZE_OPTIONS, usePagination } from "./pagination";
import RemoteSelect from "./RemoteSelect";
import { ApiResponse, PageQuery } from "../types/api";
import { ExportFormat } from "../api/fetch";
import ExportButton from "./ExportButton";
import { useTranslation } from "react-i18next";

export interface TableEntitiesRef {
  reset: () => void;
  reload: () => void;
}

export interface TableEntitiesProps<T> {
  title: string;
  loading: boolean;
  // loads a page: pass page to the get of the controller (top, skip, count)
  // and the total of the response to setDataValue
  load: (
    filters: Record<string, any>,
    search: string,
    page: PageQuery,
    setDataValue: (data: T[], total?: number) => void
  ) => void;
  columns: ColumnsType<T>;
  filters?: FilterItem[];
  footer?: () => React.ReactNode;
  // downloads every row of the current filters and search as CSV or Excel;
  // without it there is no Export button
  exportFile?: (
    filters: Record<string, any>,
    search: string,
    format: ExportFormat
  ) => Promise<ApiResponse<void>>;
}

const TableEntities = <T extends object>(
  {
    load,
    columns,
    title,
    loading,
    footer,
    filters = [],
    exportFile,
  }: TableEntitiesProps<T>,
  ref?: React.Ref<TableEntitiesRef>
) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState<string>("");
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const [dataValue, setDataValue] = useState<T[]>([]);
  const [form] = Form.useForm();

  // a new search or filter goes back to the first page
  const pagination = usePagination(
    10,
    JSON.stringify({ search, filterValues })
  );

  const setPage = (data: T[], total?: number) => {
    setDataValue(data);
    pagination.onLoaded(data.length, total ?? data.length);
  };

  const loadPage = () =>
    load(filterValues, search, pagination.query, setPage);

  const isMobile = useIsMobile();
  const componentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef: componentRef });

  const onFilterChange = (f: FilterItem, value?: string) => {
    const params = { ...filterValues };
    const key = f.key;

    if (value) params[key] = value;
    else delete params[key];

    setFilterValues(params);
  };

  const reset = () => {
    setSearch("");
    setFilterValues({});
    form.resetFields();
  };

  useImperativeHandle(ref, () => ({
    reset: reset,
    reload: loadPage,
  }));

  // load reads the latest props; the page reloads only when these change
  // not pagination.current in the deps: the linter takes .current for a ref
  const { current: currentPage, pageSize } = pagination;
  const onQueryChange = useEffectEvent(loadPage);
  useEffect(() => {
    onQueryChange();
  }, [search, filterValues, currentPage, pageSize]);

  return (
    <div className="table-panel">
      <Row justify="space-between" align="middle" gutter={[8, 8]}>
        <Col>
          <Typography>
            <Title level={3} className="table-panel-title">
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
                    {f.fetchOptions ? (
                      <RemoteSelect
                        fetchOptions={f.fetchOptions}
                        onChange={(e) => onFilterChange(f, e)}
                        style={isMobile ? { width: "100%" } : f.styles}
                        allowClear
                        placeholder={f.name}
                      />
                    ) : (
                      <Select
                        onChange={(e) => onFilterChange(f, e)}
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
                    )}
                  </Form.Item>
                </Col>
              ))}
              <Col flex="auto">
                <Form.Item name="search">
                  <Input.Search
                    placeholder={t("actions.search")}
                    onSearch={(v) => setSearch(v)}
                  />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item>
                  <Button
                    disabled={loading}
                    onClick={reset}
                    aria-label={t("actions.resetFilters")}
                    icon={<UndoOutlined />}
                  />
                </Form.Item>
              </Col>
              {exportFile && (
                <Col>
                  <ExportButton
                    disabled={loading}
                    onExport={(format) => exportFile(filterValues, search, format)}
                  />
                </Col>
              )}
              <Col>
                <Button
                  type="primary"
                  onClick={() => print()}
                  icon={<PrinterOutlined />}
                >
                  {!isMobile && t("actions.print")}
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
                    pagination={{
                      current: pagination.current,
                      pageSize: pagination.pageSize,
                      total: pagination.total,
                      onChange: pagination.onChange,
                      pageSizeOptions: PAGE_SIZE_OPTIONS,
                      showSizeChanger: !isMobile,
                      showTotal: isMobile ? undefined : (count) => t("table.items", { count }),
                      // the printed page has no pagination
                      className: "no-print",
                    }}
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
    </div>
  );
};

// forwardRef loses the type parameter: give it back to the callers
export default forwardRef(TableEntities) as <T extends object>(
  props: TableEntitiesProps<T> & { ref?: React.Ref<TableEntitiesRef> }
) => React.ReactElement;

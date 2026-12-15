import { ComponentType, ReactNode, useRef, useState } from "react";
import { Button, message, Popconfirm, Space, Tooltip, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { QueryOptions } from "odata-query";
import TableEntities, { TableEntitiesRef } from "./TableEntities";
import { FilterItem } from "./FilterSearch";
import { ApiResponse, PageQuery } from "../types/api";
import { useTranslation } from "react-i18next";

export interface CrudController<T, F> {
  get: (query: Partial<QueryOptions<T>>) => Promise<ApiResponse<T[]>>;
  create: (form: F) => Promise<ApiResponse<unknown>>;
  edit?: (form: F, id: string) => Promise<ApiResponse<unknown>>;
  remove: (id: string) => Promise<ApiResponse<unknown>>;
}

// what CrudPage gives the form of an entity: it saves with onOk, which answers
// the API's response, and stays open until it is ok (FormModal)
export interface EntityFormProps<F, V> {
  open: boolean;
  values?: V;
  onCancel: () => void;
  onOk: (form: F) => Promise<ApiResponse<unknown>>;
}

export interface CrudPageProps<T extends { id: string }, F, V> {
  // plural, the title of the page: "Cities"
  title: string;
  // singular, for the buttons and messages: "City"
  entity: string;
  controller: CrudController<T, F>;
  // select, expand and filter of a search; the page is added by the table
  query: (
    search: string,
    filters: Record<string, string>
  ) => Partial<QueryOptions<T>>;
  columns: ColumnsType<T>;
  filters?: FilterItem[];
  Form: ComponentType<EntityFormProps<F, V>>;
  // the values of the form to edit an element; without it there is no Edit
  toFormValues?: (value: T) => V;
  renderShow?: (value: T, open: boolean, onClose: () => void) => ReactNode;
  canCreate?: boolean;
}

// The screens of the panels that list, create, edit and delete one kind of
// entity: each page only says what to ask for, which columns, which form and
// which detail.
function CrudPage<T extends { id: string }, F, V>({
  title,
  entity,
  controller,
  query,
  columns,
  filters,
  Form,
  toFormValues,
  renderShow,
  canCreate = true,
}: CrudPageProps<T, F, V>) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<T>();
  // taken when Edit is clicked: the same object while it is edited, so the
  // form does not reset what the user types
  const [editValues, setEditValues] = useState<V>();
  const [showing, setShowing] = useState<T>();

  const tableRef = useRef<TableEntitiesRef>({
    reload: () => {},
    reset: () => {},
  });

  const load = async (
    filterValues: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: T[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await controller.get({
      ...page,
      ...query(search, filterValues),
    });

    if (response.ok) setDataValue(response.value || [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  // closes the form and reloads only if the API accepted it
  const save = async (
    request: Promise<ApiResponse<unknown>>,
    done: "crudPage.created" | "crudPage.edited",
    close: () => void
  ) => {
    const response = await request;
    if (response.ok) {
      message.success(t(done, { entity }));
      close();
      tableRef.current.reload();
    }
    return response;
  };

  const remove = async (value: T) => {
    setLoading(true);
    const response = await controller.remove(value.id);

    if (response.ok) {
      message.success(t("crudPage.deleted", { entity }));
      tableRef.current.reload();
    } else message.error(response.message);
    setLoading(false);
  };

  const actionsColumn: ColumnsType<T>[number] = {
    title: t("crudPage.actions"),
    key: "actions",
    fixed: "right",
    render: (value: T) => (
      <Space size={2}>
        {renderShow && (
          <Tooltip title={t("crudPage.show")}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              aria-label={t("crudPage.showEntity", { entity })}
              onClick={() => setShowing(value)}
            />
          </Tooltip>
        )}
        {toFormValues && controller.edit && (
          <Tooltip title={t("crudPage.edit")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              aria-label={t("crudPage.editEntity", { entity })}
              onClick={() => {
                setEditing(value);
                setEditValues(toFormValues(value));
              }}
            />
          </Tooltip>
        )}
        <Popconfirm
          title={t("crudPage.deleteConfirm", { entity: entity.toLowerCase() })}
          description={t("crudPage.cannotUndo")}
          okText={t("crudPage.delete")}
          okButtonProps={{ danger: true }}
          onConfirm={() => remove(value)}
        >
          <Tooltip title={t("crudPage.delete")}>
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={t("crudPage.deleteEntity", { entity })}
            />
          </Tooltip>
        </Popconfirm>
      </Space>
    ),
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{title}</Typography.Title>
        {canCreate && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={loading}
            onClick={() => setCreating(true)}
          >
            {t("crudPage.new", { entity: entity.toLowerCase() })}
          </Button>
        )}
      </div>
      <div className="m-10">
        <TableEntities
          ref={tableRef}
          title={title}
          loading={loading}
          filters={filters}
          columns={[...columns, actionsColumn]}
          load={load}
        />
      </div>

      <Form
        open={creating}
        onCancel={() => setCreating(false)}
        onOk={(form) =>
          save(controller.create(form), "crudPage.created", () => setCreating(false))
        }
      />
      {editing && controller.edit && editValues && (
        <Form
          open={!!editing}
          values={editValues}
          onCancel={() => setEditing(undefined)}
          onOk={(form) =>
            save(controller.edit!(form, editing.id), "crudPage.edited", () =>
              setEditing(undefined)
            )
          }
        />
      )}
      {showing &&
        renderShow?.(showing, !!showing, () => setShowing(undefined))}
    </div>
  );
}

export default CrudPage;

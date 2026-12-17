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
import ActiveSwitch from "./ActiveSwitch";
import { FilterItem } from "./FilterSearch";
import { ApiResponse, PageQuery } from "../types/api";
import { apiExport } from "../api/fetch";
import { useTranslation } from "react-i18next";

export interface CrudController<T, F> {
  get: (query: Partial<QueryOptions<T>>) => Promise<ApiResponse<T[]>>;
  // the read of the panel, with the token (its managers also see the inactive
  // elements); get when there is none
  getManaged?: (query: Partial<QueryOptions<T>>) => Promise<ApiResponse<T[]>>;
  // PATCH <controller>/<id>/activation: with it, the page has an Active column
  // and a filter by state
  setActive?: (id: string, isActive: boolean) => Promise<ApiResponse<unknown>>;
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

// the key of the filter by state, which CrudPage adds to the query of the page
const STATE_FILTER = "isActive";

export interface CrudPageProps<T extends { id: string; isActive?: boolean }, F, V> {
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
  rowAction?: (value: T, reload: () => void) => ReactNode;
  canCreate?: boolean;
  // why the user cannot create, edit, delete or switch now (an agency not
  // approved yet): those actions are disabled with it as their tooltip
  lockedReason?: string;
  // the resource of GET <resource>/export: with it, the table exports the rows
  // of its current search and filters as CSV or Excel
  exportResource?: string;
}

// The screens of the panels that list, create, edit and delete one kind of
// entity: each page only says what to ask for, which columns, which form and
// which detail.
function CrudPage<T extends { id: string; isActive?: boolean }, F, V>({
  title,
  entity,
  controller,
  query,
  columns,
  filters,
  Form,
  toFormValues,
  renderShow,
  rowAction,
  canCreate = true,
  lockedReason,
  exportResource,
}: CrudPageProps<T, F, V>) {
  const locked = !!lockedReason;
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
    const { [STATE_FILTER]: state, ...pageFilters } = filterValues;
    const response = await (controller.getManaged ?? controller.get)({
      ...page,
      ...withState(query(search, pageFilters), state),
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

  // the state of every row, and only the active or inactive ones with the filter
  const withState = (pageQuery: Partial<QueryOptions<T>>, state?: string) => {
    if (!controller.setActive) return pageQuery;

    const select = pageQuery.select as string[] | undefined;
    return {
      ...pageQuery,
      select: (select ? [...select, "isActive"] : undefined) as QueryOptions<T>["select"],
      filter: state
        ? { and: [pageQuery.filter ?? {}, { isActive: { eq: state === "true" } }] }
        : pageQuery.filter,
    } as Partial<QueryOptions<T>>;
  };

  const activationColumns: ColumnsType<T> = controller.setActive
    ? [
        {
          title: t("activation.active"),
          key: "isActive",
          render: (value: T & { name?: string }) => (
            <ActiveSwitch
              active={value.isActive ?? true}
              label={`${entity} ${value.name ?? ""}`.trim()}
              disabled={locked}
              onChange={(isActive) => controller.setActive!(value.id, isActive)}
              onChanged={() => tableRef.current.reload()}
            />
          ),
        },
      ]
    : [];

  const stateFilters: FilterItem[] = controller.setActive
    ? [
        {
          name: t("activation.state"),
          key: STATE_FILTER,
          options: [
            { label: t("activation.active"), value: "true" },
            { label: t("activation.inactive"), value: "false" },
          ],
          styles: { width: 140 },
        },
      ]
    : [];

  const actionsColumn: ColumnsType<T>[number] = {
    title: t("crudPage.actions"),
    key: "actions",
    fixed: "right",
    render: (value: T) => (
      <Space size={2}>
        {rowAction?.(value, () => tableRef.current.reload())}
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
          <Tooltip title={lockedReason ?? t("crudPage.edit")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              disabled={locked}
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
          disabled={locked}
        >
          <Tooltip title={lockedReason ?? t("crudPage.delete")}>
            <Button
              type="text"
              danger
              disabled={locked}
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
          <Tooltip title={lockedReason}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={loading || locked}
              onClick={() => setCreating(true)}
            >
              {t("crudPage.new", { entity: entity.toLowerCase() })}
            </Button>
          </Tooltip>
        )}
      </div>
      <div className="m-10">
        <TableEntities
          ref={tableRef}
          title={title}
          loading={loading}
          filters={[...(filters ?? []), ...stateFilters]}
          columns={[...columns, ...activationColumns, actionsColumn]}
          load={load}
          exportFile={
            exportResource
              ? (filterValues, search, format, page) => {
                  const { [STATE_FILTER]: state, ...pageFilters } = filterValues;
                  return apiExport(
                    exportResource,
                    { ...withState(query(search, pageFilters), state), ...page },
                    format
                  );
                }
              : undefined
          }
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

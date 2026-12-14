import { ReactNode } from "react";
import { Empty, List, Pagination, Typography } from "antd";
import { Image as ApiImage } from "../types/api";
import { useIsMobile } from "./responsive";
import { PAGE_SIZE_OPTIONS } from "./pagination";

export interface ShowEntitiesPagination {
  current: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
}

export interface ShowEntitiesProps<T> {
  data: T[];
  loading: boolean;
  // the page of data in the server (usePagination)
  pagination?: ShowEntitiesPagination;
  actions?: (value: T) => ReactNode[];
  content: (value: T) => ReactNode;
  convert: (value: T) => {
    avatar?: ReactNode;
    title?: string;
    description?: ReactNode;
    image: ApiImage;
    footerImage?: ReactNode;
  };
}

// The catalog: every entity is a pass, with its photo, what it is and what it
// includes, and, for offers, a stub with the price, the dates and the reserve
// button, torn off along a perforated line (beside it on desktop, under it on
// phones).
function ShowEntities<T>({
  data,
  actions,
  content,
  convert,
  loading,
  pagination,
}: ShowEntitiesProps<T>) {
  const isMobile = useIsMobile();

  return (
    <div className="show-entities">
      <List
        loading={loading}
        dataSource={data}
        split={false}
        locale={{
          emptyText: (
            <Empty description="Nothing matches these filters. Try others or clear them." />
          ),
        }}
        renderItem={(item, idx) => {
          const entity = convert(item);
          return (
            <article key={idx} className="pass">
              <div className="pass-media">
                <img src={entity.image.url} alt={entity.image.name} />
              </div>
              <div className="pass-main">
                <div className="pass-heading">
                  {entity.avatar}
                  <Typography.Title level={3} className="pass-title">
                    {entity.title}
                  </Typography.Title>
                </div>
                {entity.description && (
                  <p className="pass-description">{entity.description}</p>
                )}
                <div className="pass-content">{content(item)}</div>
                {actions && (
                  <div className="pass-actions">
                    {actions(item).map((a, i) => (
                      <span key={i} className="pass-action">
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {entity.footerImage && (
                <div className="pass-stub">{entity.footerImage}</div>
              )}
            </article>
          );
        }}
      />
      {pagination && pagination.total > 0 && (
        <div className="show-entities-pagination">
          <Pagination
            {...pagination}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            showSizeChanger={!isMobile}
            simple={isMobile}
          />
        </div>
      )}
    </div>
  );
}

export default ShowEntities;

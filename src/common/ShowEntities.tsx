import { Fragment, ReactNode } from "react";
import { Avatar, Card, Divider, Image, List, Pagination } from "antd";
import logo from "../assets/logo.jpg";
import { Image as ApiImage } from "../types/api";
import { useIsMobile } from "./responsive";
import Title from "antd/es/typography/Title";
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

// a card per entity: text and actions beside the image on desktop, under it
// on phones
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
        itemLayout="vertical"
        size="small"
        dataSource={data}
        renderItem={(item, idx) => {
          const entity = convert(item);
          return (
            <Card
              hoverable
              key={idx}
              className="show-entity"
              styles={{ body: { padding: isMobile ? 12 : 24 } }}
            >
              <div className="show-entity-row">
                <div className="show-entity-media">
                  <Image
                    preview={false}
                    className="show-entity-image"
                    alt={entity.image.name}
                    src={entity.image.url}
                  />

                  {entity.footerImage && (
                    <div className="show-entity-footer">
                      {entity.footerImage}
                    </div>
                  )}
                </div>
                <div className="show-entity-body">
                  <div className="show-entity-title">
                    {entity.avatar ? (
                      entity.avatar
                    ) : (
                      <Avatar
                        size={isMobile ? 32 : 40}
                        src={logo}
                        shape="square"
                      />
                    )}
                    <Title level={5} style={{ margin: 0 }}>
                      {entity.title}
                    </Title>
                  </div>
                  <div className="show-entity-content">{content(item)}</div>
                  {actions && (
                    <div className="show-entity-actions">
                      {actions(item).map((a, i) => (
                        <Fragment key={i}>
                          {i > 0 && <Divider type="vertical" />}
                          {a}
                        </Fragment>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        }}
      />
      {pagination && pagination.total > 0 && (
        <div className="center-content mt-5">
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

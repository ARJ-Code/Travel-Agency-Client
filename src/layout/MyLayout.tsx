import MyHeader from "../layout/MyHeader";
import { FC, useEffect, useRef, useState } from "react";
import { Layout, Drawer } from "antd";
import { useLocation } from "react-router";
import { WebRouter } from "../routes/WebRoute";
import { useIsMobile } from "../common/responsive";
import { isPanelPath } from "../common/roles";
import MySider from "./MySider";
import SiteHeader from "./SiteHeader";
import { SIDER_BG } from "../theme";
import AgencyApprovalBanner from "../common/agency/AgencyApprovalBanner";
import AgencyPaymentsBanner from "../common/agency/AgencyPaymentsBanner";

const { Header, Content, Sider } = Layout;

// The public site has a top bar; the agency and admin panels (/agency, /app)
// a sider that collapses by itself below lg (992px), or a drawer on phones.
const MyLayout: FC = () => {
  const isMobile = useIsMobile();
  const { pathname } = useLocation();
  const inPanel = isPanelPath(pathname);

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // the content scrolls, not the window: go back to the top on every page
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  if (!inPanel)
    return (
      <Layout className="global-layout">
        <Layout className="layout-content" ref={contentRef}>
          <SiteHeader />
          <Content className="layout-main">
            <WebRouter />
          </Content>
        </Layout>
      </Layout>
    );

  return (
    <Layout className="global-layout">
      {isMobile ? (
        <Drawer
          placement="left"
          closable={false}
          onClose={() => setDrawerOpen(false)}
          open={drawerOpen}
          width={260}
          styles={{ body: { padding: 0, backgroundColor: SIDER_BG } }}
        >
          <MySider collapsed={false} onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      ) : (
        <Sider
          collapsible
          breakpoint="lg"
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          width={230}
        >
          <MySider collapsed={collapsed} />
        </Sider>
      )}

      <Layout className="layout-content" ref={contentRef}>
        <Header className="layout-header">
          <MyHeader isMobile={isMobile} openMenu={() => setDrawerOpen(true)} />
        </Header>

        <Content className="layout-main">
          {pathname.startsWith("/agency") && (
            <>
              <AgencyApprovalBanner />
              <AgencyPaymentsBanner />
            </>
          )}
          <WebRouter />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MyLayout;

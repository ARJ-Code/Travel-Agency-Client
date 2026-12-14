import { Spin } from "antd";

// while the code of a page arrives
const PageLoading = () => (
  <div className="page-loading">
    <Spin size="large" />
  </div>
);

export default PageLoading;

import { Form } from "antd";
import { useNavigate } from "react-router";
import SearchBar from "./SearchBar";
import { SearchFields, toQuery } from "./searchQuery";

// the search of the landing: it opens the results
export default function SearchForm() {
  const navigate = useNavigate();
  return (
    <Form
      className="search-form"
      layout="vertical"
      requiredMark={false}
      onFinish={(values: SearchFields) => navigate(`/search?${toQuery(values)}`)}
    >
      <SearchBar />
    </Form>
  );
}

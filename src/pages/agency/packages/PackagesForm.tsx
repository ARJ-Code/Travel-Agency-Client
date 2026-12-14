import { Form, Input, InputNumber, message } from "antd";
import { FC, useContext, useEffect, useMemo } from "react";
import dayjs from "dayjs";
import { Filter } from "../../../types/odata";
import { excursionOffer, flightOffer, hotelOffer } from "../../../api/offers";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import { PackageFormType } from "../../../types/packages";
import { UserContext } from "../../../context/UserContext";
import { UserAgencyContext } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface PackageFormData {
  name: string;
  discount: number;
  description: string;
  hotelOffers?: string[];
  excursionOffers?: string[];
  flightOffers?: string[];
}

export type PackageFormProps = EntityFormProps<
  PackageFormType,
  PackageFormData
>;

export const PackageForm: FC<PackageFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const [form] = Form.useForm<PackageFormData>();
  const { user } = useContext(UserContext);

  // catalogs searched in the server while typing: the future offers of the
  // agency of the user
  const agencyId = (user as UserAgencyContext).agencyId;
  const { hotelOfferOptions, excursionOfferOptions, flightOfferOptions } =
    useMemo(() => {
      const toDate = dayjs().toDate().valueOf();
      const filter: Filter = {
        and: [
          { agencyId: { eq: { type: "guid", value: agencyId } } },
          { startDate: { ge: toDate } },
        ],
      };

      return {
        hotelOfferOptions: odataOptions(hotelOffer().get, {
          select: ["id", "name"],
          label: (x) => x.name,
          filter,
        }),
        excursionOfferOptions: odataOptions(excursionOffer().get, {
          select: ["id", "name"],
          label: (x) => x.name,
          filter,
        }),
        flightOfferOptions: odataOptions(flightOffer().get, {
          select: ["id", "name"],
          label: (x) => x.name,
          filter,
        }),
      };
    }, [agencyId]);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(values ?? { discount: 0 });
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? "Edit package" : "New package"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create package"}
      size="lg"
      onFinish={async (values) => {
        if (
          (values.excursionOffers ?? []).length +
            (values.flightOffers ?? []).length +
            (values.hotelOffers ?? []).length ===
          0
        ) {
          message.error("Select at least one offer");
          return;
        }

        return onOk({
          name: values.name,
          description: values.description,
          discount: values.discount ?? 0,
          hotelOffers: values.hotelOffers ?? [],
          excursionOffers: values.excursionOffers ?? [],
          flightOffers: values.flightOffers ?? [],
        });
      }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Havana and Varadero week" />
      </Form.Item>

      <Form.Item
        name="discount"
        label="Discount"
        rules={[
          {
            type: "number",
            min: 0,
            max: 100,
            message: "The discount is between 0 and 100",
          },
        ]}
      >
        <InputNumber
          placeholder="0 to 100"
          precision={2}
          suffix="%"
          min={0}
          max={100}
        />
      </Form.Item>

      <Form.Item
        name="description"
        label="Description"
        className="span-2"
        rules={[{ required: true, message: "Introduce the description" }]}
      >
        <Input.TextArea
          rows={3}
          placeholder="What the package includes and why it is worth it"
        />
      </Form.Item>

      <Form.Item name="hotelOffers" label="Hotel offers" className="span-2">
        <RemoteSelect
          fetchOptions={hotelOfferOptions}
          mode="multiple"
          allowClear
          placeholder="Search the future hotel offers of the agency"
        />
      </Form.Item>

      <Form.Item
        name="excursionOffers"
        label="Excursion offers"
        className="span-2"
      >
        <RemoteSelect
          fetchOptions={excursionOfferOptions}
          mode="multiple"
          allowClear
          placeholder="Search the future excursion offers of the agency"
        />
      </Form.Item>

      <Form.Item name="flightOffers" label="Flight offers" className="span-2">
        <RemoteSelect
          fetchOptions={flightOfferOptions}
          mode="multiple"
          allowClear
          placeholder="Search the future flight offers of the agency"
        />
      </Form.Item>
    </FormModal>
  );
};

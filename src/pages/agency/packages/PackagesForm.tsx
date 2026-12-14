import { Form, Input, InputNumber, message, Modal, Typography } from "antd";
import { FC, useContext, useEffect, useMemo, useState } from "react";
import { Filter } from "../../../types/odata";
import { excursionOffer, flightOffer, hotelOffer } from "../../../api/offers";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import { PackageFormType } from "../../../types/packages";
import Title from "antd/es/typography/Title";
import { UserContext } from "../../../context/UserContext";
import { UserAgencyContext } from "../../../types/auth";
import dayjs from "dayjs";

export interface PackageFormData {
  name: string;
  discount: number;
  description: string;
  hotelOffers?: string[];
  excursionOffers?: string[];
  flightOffers?: string[];
}

export interface PackageFormProps {
  onOk: (form: PackageFormType) => void;
  onCancel: () => void;
  values?: PackageFormData;
  open: boolean;
}

export const PackageForm: FC<PackageFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const [form] = Form.useForm<PackageFormData>();
  const { user } = useContext(UserContext);

  const [discount, setDiscount] = useState<number>(0);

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
    if (open) form.resetFields();
    if (values) {
      form.setFieldsValue({ ...values });
      setDiscount(values.discount ?? 0);
    } else setDiscount(0);
  }, [open, form, values]);

  return (
    <Modal
      open={open}
      title={
        <Typography>
          <Title level={3}>Package</Title>
        </Typography>
      }
      onOk={form.submit}
      onCancel={onCancel}
    >
      <Form
        layout="vertical"
        style={{ marginTop: "20px" }}
        form={form}
        onFinish={(values: PackageFormData) => {
          if (
            (values.excursionOffers ?? []).length +
              (values.flightOffers ?? []).length +
              (values.hotelOffers ?? []).length ===
            0
          ) {
            message.error("You most select an offer");
            return;
          }

          onOk({
            name: values.name,
            description: values.description,
            discount,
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
          <Input placeholder="Introduce the name" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: "Introduce the description" }]}
        >
          <Input.TextArea placeholder="Introduce the description" />
        </Form.Item>

        <Form.Item name="discount" label="Discount">
          <InputNumber
            placeholder="Introduce the discount"
            min={0}
            max={100}
            value={discount}
            onChange={(value) => setDiscount(value ?? 0)}
            defaultValue={0}
          />
        </Form.Item>

        <Form.Item name="hotelOffers" label="Hotel Offers">
          <RemoteSelect
            fetchOptions={hotelOfferOptions}
            mode="multiple"
            allowClear
            placeholder="Select the hotel offers"
          />
        </Form.Item>

        <Form.Item name="excursionOffers" label="Excursion Offers">
          <RemoteSelect
            fetchOptions={excursionOfferOptions}
            mode="multiple"
            allowClear
            placeholder="Select the excursion offers"
          />
        </Form.Item>

        <Form.Item name="flightOffers" label="Flight Offers">
          <RemoteSelect
            fetchOptions={flightOfferOptions}
            mode="multiple"
            allowClear
            placeholder="Select the flight offers"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

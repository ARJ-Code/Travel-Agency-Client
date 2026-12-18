import { fireEvent, screen } from "@testing-library/react";

// chooses a country in the CountrySelect of the label, by its name
export const chooseCountry = async (label: string, name: string) => {
  const input = screen.getByLabelText(label);
  fireEvent.mouseDown(input);
  fireEvent.change(input, { target: { value: name } });
  fireEvent.click(await screen.findByTitle(name));
};

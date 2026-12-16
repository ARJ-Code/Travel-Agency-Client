import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import UsersAgency from "./UsersAgency";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { AgencyStatus } from "../../../types/agency";
import { Roles, UserAgencyContext } from "../../../types/auth";

const luis = {
  id: "u2",
  name: "Luis",
  email: "luis@sol.com",
  role: Roles.EmployeeAgency,
  isActive: true,
  createdAt: "2026-12-01T10:00:00Z",
};

const renderPage = (api: ReturnType<typeof fakeApi>, agencyStatus: AgencyStatus = "Approved") => {
  vi.stubGlobal("fetch", api);
  const user: UserAgencyContext = {
    id: "u1",
    name: "Ana",
    token: "jwt",
    role: Roles.AdminAgency,
    agencyId: "a1",
    agencyName: "Sol Travel",
    faxNumber: null,
    agencyStatus,
    rejectionReason: null,
  };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <UsersAgency />
    </UserContext.Provider>
  );
};

// the open modal with this title (antd keeps the closed ones in the page)
const modal = async (title: string | RegExp) =>
  (await screen.findByText(title, { selector: ".ant-modal-title" })).closest(".ant-modal") as HTMLElement;

const called = (api: ReturnType<typeof fakeApi>, path: RegExp, method: string) =>
  vi.waitFor(() =>
    expect(api).toHaveBeenCalledWith(expect.stringMatching(path), expect.objectContaining({ method }))
  );

describe("the users of the agency in its panel", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lists them with their state, newest first, and switches one off", async () => {
    const api = fakeApi({
      userAgency: { body: [luis], total: 1 },
      "PATCH userAgency/u2/activation": { status: 204 },
    });
    renderPage(api);

    expect(await screen.findByText("Luis")).toBeInTheDocument();
    expect(screen.getByText("Employee")).toBeInTheDocument();
    expect(screen.getByText("2026-12-01")).toBeInTheDocument();
    const url = decodeURIComponent(api.mock.calls[0][0].toString());
    expect(url).toContain("$select=id,name,email,role,isActive,createdAt");
    expect(url).toContain("$orderby=createdAt desc");

    fireEvent.click(screen.getByRole("switch", { name: "Active: Luis" }));
    await called(api, /\/userAgency\/u2\/activation$/, "PATCH");
  });

  it("edits one without asking for its password", async () => {
    const api = fakeApi({
      userAgency: { body: [luis], total: 1 },
      "PUT userAgency/u2": { status: 204 },
    });
    renderPage(api);

    fireEvent.click(await screen.findByRole("button", { name: "Edit Luis" }));
    const dialog = await modal("Edit user");
    expect(await within(dialog).findByDisplayValue("luis@sol.com")).toBeInTheDocument();
    expect(within(dialog).queryByLabelText("Password")).not.toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Luis Gómez" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await called(api, /\/userAgency\/u2$/, "PUT");
    const [, init] = api.mock.calls.find(([, i]) => i?.method === "PUT")!;
    expect(JSON.parse(init!.body as string)).toEqual({
      name: "Luis Gómez",
      email: "luis@sol.com",
      role: Roles.EmployeeAgency,
    });
  });

  it("sets the password of one", async () => {
    const api = fakeApi({
      userAgency: { body: [luis], total: 1 },
      "POST userAgency/u2/password": { status: 204 },
    });
    renderPage(api);

    fireEvent.click(await screen.findByRole("button", { name: "Set the password of Luis" }));
    const dialog = await modal(/Luis/);
    const [password, confirm] = within(dialog).getAllByLabelText(/password/i, { selector: "input" });
    fireEvent.change(password, { target: { value: "new-password" } });
    fireEvent.change(confirm, { target: { value: "new-password" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await called(api, /\/userAgency\/u2\/password$/, "POST");
  });

  it("deletes one after confirming", async () => {
    const api = fakeApi({
      userAgency: { body: [luis], total: 1 },
      "DELETE userAgency/u2": { status: 204 },
    });
    renderPage(api);

    fireEvent.click(await screen.findByRole("button", { name: "Delete Luis" }));
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));

    await called(api, /\/userAgency\/u2$/, "DELETE");
  });

  it("only reads while the agency is not approved", async () => {
    renderPage(fakeApi({ userAgency: { body: [luis], total: 1 } }), "Pending");

    expect(await screen.findByText("Luis")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /New user/ })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Active: Luis" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Edit Luis" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Delete Luis" })).toBeDisabled();
  });
});

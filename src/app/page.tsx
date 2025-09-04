"use client";

import { useEffect, useMemo, useState } from "react";
import { set, z } from "zod";
import { formConfig } from "@/Schema/DataSchema";
import toast from "react-hot-toast";

type Field = (typeof formConfig.fields)[number];

export default function DynamicForm() {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [existingUsers, setExistingUsers] = useState<any[]>([]);
  const [selectedpage, setSelectedPage] = useState(0);
  const [Searcheduser, setSearcheduser] = useState("");
  useEffect(() => {
    const storedUsers = localStorage.getItem("users");
    setExistingUsers(storedUsers ? JSON.parse(storedUsers) : []);
  }, []);

  // building Zod schema
  const schema = z.object(
    formConfig.fields.reduce((acc: any, field: Field) => {
      let validator: any;

      switch (field.type) {
        case "text":
        case "textarea":
          validator = z
            .string({ message: `${field.label} is required` })
            .min(field.validation?.minLength || 0, `${field.label} too short`)
            .max(field.validation?.maxLength || 50, `${field.label} too long`);
          if (!field.validation?.required) validator = validator.optional();
          break;

        case "email":
          validator = z
            .string({ message: `${field.label} is required` })
            .email("Invalid email");
          if (!field.validation?.required) validator = validator.optional();
          break;

        case "number":
          validator = z
            .number({ message: `${field.label} is required` })
            .min(
              field.validation?.min || 18,
              `${field.label} must be at least ${field.validation?.min || 0}`
            );
          if (!field.validation?.required) validator = validator.optional();
          break;

        case "select":
          validator = z.enum(
            [...(field.options ?? [])] as [string, ...string[]],
            { message: `${field.label} is required` }
          );
          break;

        default:
          validator = z.string();
      }

      acc[field.name] = validator;
      return acc;
    }, {})
  );

  const handleChange = (name: string, value: any) => {
    setFormData({ ...formData, [name]: value });
  };

  //Search Functionality
  useEffect(() => {
    const storedUsers = localStorage.getItem("users");
    const users = storedUsers ? JSON.parse(storedUsers) : [];
    setExistingUsers(
      users.filter(
        (user: any) =>
          Searcheduser === "" ||
          (user.fullName &&
            user.fullName.toLowerCase().includes(Searcheduser.toLowerCase()))
      )
    );
  }, [Searcheduser]);

  //handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(formData);

    if (!result.success) {
      toast.error(result.error.issues.map((i) => i.message).join(", "));
      return;
    }

    toast.success("Form submitted successfully!");
    const newuser = result.data;
    const stored = localStorage.getItem("users");
    const existingUsers = stored ? JSON.parse(stored) : [];

    const updatedUsers = [...existingUsers, newuser];
    setExistingUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    console.log("Submitted Data:", result.data);
    setFormData({});
    return;
  };

  // sort by Age
  const sortbyAge = () => {
    // compare age one by one
    const sorted = [...existingUsers].sort(
      (a, b) => (a.age ?? 0) - (b.age ?? 0)
    );
    setExistingUsers(sorted);
  };

  // sort by name
  const sortbyName = () => {
    // compares name one by one
    const sorted = [...existingUsers].sort((a, b) => {
      const nameA = (a.fullName ?? "").toLowerCase();
      const nameB = (b.fullName ?? "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
    setExistingUsers(sorted);
  };

  return (
    <div className="px-2 sm:px-0">
      {/* Header  */}
      <div className="justify-center pt-2 items-center text-center my-10">
        <h2 className="text-4xl font-bold mb-6">{formConfig.title}</h2>
      </div>

      {/* Form  */}
      <div className="max-w-xl mx-auto p-2 sm:p-6 bg-white shadow-lg rounded-lg">
        <form onSubmit={handleSubmit} className="space-y-4 ">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {formConfig.fields.map((field) => (
              <div key={field.name} className="flex flex-col">
                <label className="mb-1 font-medium">{field.label}</label>

                {field.type === "text" ||
                field.type === "email" ||
                field.type === "number" ? (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    value={formData[field.name] || ""}
                    onChange={(e) =>
                      handleChange(
                        field.name,
                        field.type === "number"
                          ? Number(e.target.value)
                          : e.target.value
                      )
                    }
                    className="p-2 border rounded-lg focus:ring focus:ring-blue-300"
                  />
                ) : field.type === "textarea" ? (
                  <textarea
                    placeholder={field.placeholder}
                    value={formData[field.name] || ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="p-2 border rounded-lg focus:ring focus:ring-blue-300"
                  />
                ) : field.type === "select" ? (
                  <select
                    value={formData[field.name] || ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="p-2 border rounded-lg focus:ring focus:ring-blue-300"
                  >
                    <option value="">Select {field.label}</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </form>
      </div>

      {/* Search bar  */}

      <div className="items-center justify-center text-center">
        <input
          type="text"
          placeholder="Enter Username to Search"
          value={Searcheduser}
          onChange={(e) => setSearcheduser(e.target.value)}
          className="mx-auto bg-white mt-10 p-2 border rounded-lg border-gray-500"
        />
      </div>

      {/* button for sort by age and name       */}
      <div className="justify-center items-center flex gap-5 my-3">
        <button className="bg-red-400 rounded-lg px-4 py-2" onClick={sortbyAge}>
          Sort by Age
        </button>
        <button
          className="bg-red-400 rounded-lg px-4 py-2"
          onClick={sortbyName}
        >
          Sort by Name
        </button>
      </div>

      {/* if no data or no search data  */}
      {existingUsers.length === 0 && (
        <div className="w-3/4 mx-auto mb-10 bg-white mt-10 h-64">
          There is No Details Found of User.
        </div>
      )}

      {/* if data more than 0 or search data of user */}

      {/* Table  */}
      <div>
        {existingUsers.length > 0 && (
          <table className="w-full sm:w-3/4 mx-auto mb-10 bg-white mt-10 h-64 table-fixed text-xs sm:text-sm">
            <thead>
              <tr>
                {formConfig.fields
                  .filter((f) => f.table)
                  .map((field) => (
                    <th
                      key={field.name}
                      className="py-2 px-4 border-b border-gray-200 bg-gray-100 text-left text-sm font-semibold text-gray-700"
                    >
                      {field.label}
                    </th>
                  ))}
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-100 text-left text-sm font-semibold text-gray-700">
                  Operation
                </th>
              </tr>
            </thead>
            <tbody>
              {existingUsers
                .slice(selectedpage * 5, selectedpage * 5 + 5)
                .map((e, index) => {
                  return (
                    <tr key={index} className="">
                      {formConfig.fields
                        .filter((f) => f.table)
                        .map((field) => (
                          <td
                            key={field.name}
                            className="py-2 px-2 sm:px-4 border-b border-gray-200 text-gray-700 max-w-[120px] sm:max-w-none truncate"
                          >
                            {e[field.name]}
                          </td>
                        ))}
                      <td className="py-2 px-2 sm:px-4 border-b justify-center font-semibold border-gray-200 text-gray-700 space-x-2 sm:space-x-4">
                        <button
                          onClick={() => {
                            const filteredUsers = existingUsers.filter(
                              (user, i) => i === selectedpage * 5 + index
                            );
                            setFormData(filteredUsers[0]);
                            const remainingUsers = existingUsers.filter(
                              (user, i) => i !== selectedpage * 5 + index
                            );
                            console.log("remain", remainingUsers);
                            setExistingUsers(remainingUsers);
                            localStorage.setItem(
                              "users",
                              JSON.stringify(remainingUsers)
                            );
                          }}
                          className="bg-purple-500 py-1 px-2 sm:py-2 sm:px-3 text-white rounded hover:bg-red-600 transition text-xs sm:text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            const filteredUsers = existingUsers.filter(
                              (user, i) => i !== selectedpage * 5 + index
                            );
                            setExistingUsers(filteredUsers);
                            localStorage.setItem(
                              "users",
                              JSON.stringify(filteredUsers)
                            );
                            toast.success("User deleted successfully!");
                          }}
                          className="bg-red-500 text-white py-1 px-2 sm:py-2 sm:px-3 font-semibold rounded hover:bg-red-600 transition text-xs sm:text-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              {/* Fill empty rows if less than 5 */}
              {Array.from({
                length:
                  5 -
                  existingUsers.slice(selectedpage * 5, selectedpage * 5 + 5)
                    .length,
              }).map((_, idx) => (
                <tr key={"empty-" + idx}>
                  {formConfig.fields
                    .filter((f) => f.table)
                    .map((field) => (
                      <td
                        key={field.name}
                        className="py-2 px-2 sm:px-4 border-b border-gray-200 text-gray-700"
                      >
                        &nbsp;
                      </td>
                    ))}
                  <td className="py-2 px-2 sm:px-4 border-b border-gray-200 text-gray-700"></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* if user has more than 5 */}
        {existingUsers.length > 5 && (
          <div className="text-center justify-center items-center text-xs sm:text-sm">
            <button
              className="bg-purple-400 rounded-l-lg px-2 sm:px-4 py-1 sm:py-2 disabled:text-gray-500 disabled:bg-purple-200"
              onClick={() => setSelectedPage(selectedpage - 1)}
              disabled={selectedpage == 0}
            >
              &lt; Prev
            </button>
            {[...Array(Math.ceil(existingUsers.length / 5)).keys()].map((n) => (
              <span
                className={
                  selectedpage === n
                    ? "p-2 m-2 border cursor-pointer bg-red-400"
                    : "p-2 m-2 border cursor-pointer"
                }
                onClick={() => setSelectedPage(n)}
                key={n}
              >
                {n}
              </span>
            ))}
            <button
              className="bg-purple-400 rounded-r-lg px-2 sm:px-4 py-1 sm:py-2 disabled:text-gray-500 disabled:bg-purple-200"
              onClick={() => setSelectedPage(selectedpage + 1)}
              disabled={selectedpage == Math.ceil(existingUsers.length / 5) - 1}
            >
              &gt; Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export const columns = [
    {
        key: "index",
        label: "#",
        className: ""
    },
    {
        key: "name",
        label: "Job Name",
        className: ""
    },
    {
        key: "type",
        label: "Type",
        className: ""
    },
    {
        key: "salary",
        label: "Salary",
        className: ""
    },
    {
        key: "location",
        label: "Location",
        className: ""
    },
    {
        key: "deadline",
        label: "Deadline",
        className: ""
    },
    {
        key: "status",
        label: "Status",
        className: ""
    },
    {
        key: "actions",
        label: "Actions",
        className: "text-right"
    }
];

export const filters = [
                { value: "", label: "All Jobs" },
                { value: "draft", label: "Drafts" },
                { value: "published", label: "Published" },
                { value: "closed", label: "Closed" }
              ]
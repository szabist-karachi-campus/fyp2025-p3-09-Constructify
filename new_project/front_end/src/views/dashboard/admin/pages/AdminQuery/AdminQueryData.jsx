export const columns = [
    { key: "sr", label: "SR", align: "left", width: "5%" },
    { key: "contact", label: "Contact", align: "left", width: "25%" },
    { key: "message", label: "Message", align: "left", width: "40%" },
    { key: "status", label: "Status", align: "left", width: "15%" },
    { key: "date", label: "Date", align: "left", width: "10%" },
    { key: "actions", label: "Actions", align: "right", width: "5%" }
];

export const filters = [
    { value: "", label: "All" },
    { value: "false", label: "Pending" },
    { value: "true", label: "Responded" }
];
export const filters = [
    {
        key: "",
        label: "All Companies",
        icon: "All",
    },
    {
        key: "pending",
        label: "Pending",
        icon: "Pending",
    },
    {
        key: "approved",
        label: "Approved",
        icon: "Approved",
    },
    {
        key: "rejected",
        label: "Rejected",
        icon: "Rejected",
    }
];

export const columns = [
    {
        key: 'sno',
        label: '#',
    },
    {
        key: 'company_name',
        label: 'Company',
    },
    {
        key: 'email',
        label: 'Email',
    },
    {
        key: 'phone',
        label: 'Phone',
    },
    {
        key: 'created_at',
        label: 'Registered',
    },
    {
        key: 'actions',
        label: '',
        class: 'text-right'
    },
];
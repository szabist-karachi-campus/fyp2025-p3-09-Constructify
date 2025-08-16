import { ErrorMessage, Field } from "formik";

const InputField = (props) => {
    const { label, name, as = "input", type = "text" } = props;
 
    return (
        <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            <Field name={name} as={as} type={type} className="p-2 border rounded-md focus:ring-2 focus:ring-teal-600 focus:outline-none" />
            <ErrorMessage name={name} component="div" className="text-sm text-red-500" />
        </div>
    )
};

export default InputField;
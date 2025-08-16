import { Link } from 'react-router-dom';

const Button = (props) => {
    const { to, onClick, text, type = '', disabled = false, icon, customClasses } = props 

    const classes = `bg-teal-600 text-white p-2 rounded ring-teal-600 ring-offset-2 transition duration-100 active:ring-2 hover:bg-teal-700 flex items-center gap-2 ${customClasses}`;
    
    return to ? (
        <Link
            to={to}
            className={classes}
        >
            {icon}{text}
        </Link>
    ) : (
        <button
            disabled={disabled}
            type={type}
            onClick={onClick}
            className={classes}
            >
            {icon}
            {text}
        </button>
    );
};

export default Button;

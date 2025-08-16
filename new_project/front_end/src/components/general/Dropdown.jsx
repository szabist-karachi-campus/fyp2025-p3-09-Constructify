import React, { useState, useEffect, useRef } from 'react';

const Dropdown = (props) => {
    const { 
        classes, 
        btnClasses, 
        dropdownClasses, 
        children, 
        top, 
        left, 
        right, 
        bottom, 
        options, 
        index, 
        customDropdown,
        isAbsolute = false
    } = props;

    const [showDropdown, toggleDropdown] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);

    const getPositionClass = () => {
        if (isAbsolute) return '';
        
        const positions = [];
        if (top) positions.push('bottom-full mb-1');
        if (bottom) positions.push('top-full mt-1');
        if (left) positions.push('right-0');
        if (right) positions.push('left-0');

        return positions.join(' ');
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                toggleDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const calculatePosition = () => {
        if (buttonRef.current && dropdownRef.current) {
            const buttonRect = buttonRef.current.getBoundingClientRect();
            const dropdownHeight = dropdownRef.current.offsetHeight;
            const viewportHeight = window.innerHeight;
            
            // Calculate space available below the button
            const spaceBelow = viewportHeight - buttonRect.bottom;
            const spaceAbove = buttonRect.top;
            
            // Position dropdown below if there's enough space, otherwise above
            const shouldPositionBelow = spaceBelow > dropdownHeight || spaceBelow > spaceAbove;
            
            setPosition({
                top: shouldPositionBelow 
                    ? buttonRect.bottom + window.scrollY
                    : buttonRect.top + window.scrollY - dropdownHeight,
                left: left 
                    ? buttonRect.right + window.scrollX - 192 
                    : buttonRect.left + window.scrollX
            });
        }
    };

    useEffect(() => {
        if (showDropdown && isAbsolute) {
            calculatePosition();
            
            const handleScrollOrResize = () => {
                calculatePosition();
            };

            window.addEventListener('scroll', handleScrollOrResize, { passive: true });
            window.addEventListener('resize', handleScrollOrResize);

            return () => {
                window.removeEventListener('scroll', handleScrollOrResize);
                window.removeEventListener('resize', handleScrollOrResize);
            };
        }
    }, [showDropdown, isAbsolute, left]);

    return (
        <div key={index} ref={dropdownRef} className={`relative ${classes}`}>
            <div 
                ref={buttonRef}
                className={`cursor-pointer ${btnClasses}`} 
                onClick={() => {
                    toggleDropdown((state) => !state);
                    if (!showDropdown && isAbsolute) {
                        // Recalculate position immediately when opening
                        requestAnimationFrame(() => {
                            calculatePosition();
                        });
                    }
                }}
            >
                {children}
            </div>

            {showDropdown && (
                <div 
                    className={`
                        ${getPositionClass()} 
                        ${dropdownClasses} 
                        ${isAbsolute ? 'fixed' : 'absolute'} 
                        p-1 cursor-pointer bg-white drop-shadow-lg rounded-lg text-sm text-left flex flex-col gap-1 z-50 min-w-32
                    `}
                    style={isAbsolute ? {
                        top: `${position.top}px`,
                        left: `${position.left}px`,
                        maxHeight: 'calc(100vh - 20px)',
                        overflowY: 'auto'
                    } : {}}
                >
                    {options ? options?.map((option, index) => (
                        <div 
                            key={index} 
                            onClick={(e) => {
                                e.stopPropagation();
                                option?.onClick(e); 
                                toggleDropdown(false);
                            }} 
                            className={`flex items-center gap-2 py-1 px-2 rounded hover:bg-teal-100 text-nowrap ${option.classes}`}
                        >
                            {option?.icon}{option?.label}
                        </div>
                    )) : customDropdown}
                </div>
            )}
        </div>
    );
};

export default Dropdown;
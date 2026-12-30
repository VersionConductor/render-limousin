import React, { useState } from 'react';
import { Layers } from 'lucide-react';

export default function CategoryIcon({ src, alt }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) return <Layers className="w-5 h-5" />;

    return (
        <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover"
            onError={() => setFailed(true)}
        />
    );
}

const SmartPlanLogo = ({ size = 40 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ borderRadius: "14px" }}
    >
      {/* Background */}
      <rect
        x="16"
        y="16"
        width="224"
        height="224"
        rx="50"
        fill="url(#paint0_linear)"
      />

      {/* Brain Outline */}
      <path
        d="M110 68C94 68 82 80 82 96V160C82 176 94 188 110 188H118V68H110Z"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M146 68C162 68 174 80 174 96V160C174 176 162 188 146 188H138V68H146Z"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Brain Curves Left */}
      <path
        d="M118 86C106 86 100 96 100 104C100 112 106 122 118 122"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M118 134C106 134 100 144 100 152C100 160 106 170 118 170"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Brain Curves Right */}
      <path
        d="M138 86C150 86 156 96 156 104C156 112 150 122 138 122"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M138 134C150 134 156 144 156 152C156 160 150 170 138 170"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Middle Line */}
      <path
        d="M128 76V180"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Gradient */}
      <defs>
        <linearGradient
          id="paint0_linear"
          x1="16"
          y1="16"
          x2="240"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2637D9" />
          <stop offset="1" stopColor="#5D63FF" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default SmartPlanLogo;

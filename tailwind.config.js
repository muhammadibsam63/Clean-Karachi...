/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: { extend: {
    colors: { ink:"#171717", ink2:"#202020", card:"#242424", gold:"#D6AD55", goldbright:"#F2C96D", goldhover:"#E5B85C", paper:"#F5F5F5", sub:"#A3A3A3", mute:"#737373", line:"#383838", warn:"#F59E0B", danger:"#DC2626" },
    fontFamily: { sans:["Inter","system-ui","sans-serif"], display:["'Plus Jakarta Sans'","Inter","sans-serif"] },
    boxShadow: { gold:"0 10px 40px -12px rgba(214,173,85,.45)", card:"0 18px 50px -20px rgba(0,0,0,.7)" },
  }},
  plugins: [],
};

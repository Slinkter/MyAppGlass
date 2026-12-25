// Hojas A4 del presupuesto formal para el cliente (diseño de Figma, hojas 1 y 2): hoja 1 sin medidas ni
// precio unitario, con total, términos, pago por QR y transferencia; anexo de croquis
// de 9 tarjetas por hoja. Datos de empresa desde `companyData`; términos y cuentas desde
// `shared/hoja-presupuesto` (la misma fuente que la web). Logo de empresa e íconos de pago
// (Yape, Plin y BBVA) trazados vectorialmente desde los SVG de la web. Medidas: el diseño está a
// 794 px de ancho; 1 px de diseño = 0,75 pt.
import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import { companyData } from "@gya/shared/company-data";
import { dibujarVano } from "./vanoDibujo";
import { UNIDAD_LABELS } from "@gya/shared/schemas/presupuesto-schema";
import { sinDibujo, codigoVano, partirDescripcion, vanoEsquema } from "@gya/shared/lib/vano-dibujo";
import {
  CROQUIS_POR_HOJA,
  TERMS_FIRST_COLUMN,
  HOJA_GIRO,
  HOJA_PAGO,
  buildSheetTerms,
  splitNotas,
} from "@gya/shared/lib/hoja-presupuesto";

const INK = "#0B1F4B";
const SOFT = "#5B6573";
const LINE = "#D5E0EA";
const TINT = "#F4F4F5"; // gris neutro: el dueño no quiere fondos celestes
const NAVY = "#0B1F4B";
const RED = "#FF5A5F"; // coral: título grande y triángulo del logo
const PAPER = "#FFFFFF";
const BBVA_AZUL = "#001391";
const YAPE_MORADO = "#9117A0";
const YAPE_TURQUESA = "#00CCB4";
const PLIN_PUNTO_ROSA = "#FF6EC7";
const PX = 0.75;
const MX = 44 * PX;
const MY = 40 * PX;
const QR_CANDIDATES = [
  path.join(__dirname, "..", "assets", "qr-bbva.png"),
  path.join(__dirname, "..", "src", "assets", "qr-bbva.png"),
];
const QR = QR_CANDIDATES.find((candidate) => fs.existsSync(candidate)) || QR_CANDIDATES[0];
const WEB = "www.gyacompany.com";

// Trazos vectoriales portados exactamente desde apps/web/public/brand/logo-empresa.svg (viewBox 0 0 54 54).
const LOGO_TRIANGULO = "M2.16 49.68L27 4.32L51.84 49.68H2.16Z";
const LOGO_CIRCULO =
  "M39.42 34.02C39.42 40.8794 33.8594 46.44 27 46.44C20.1406 46.44 14.58 40.8794 14.58 34.02C14.58 27.1606 20.1406 21.6 27 21.6C33.8594 21.6 39.42 27.1606 39.42 34.02Z";
const LOGO_ROMBOS = [
  "M32.193 28.3688L27 23.1758L21.807 28.3688L27 33.5618L32.193 28.3688Z",
  "M37.8442 34.02L32.6512 28.827L27.4582 34.02L32.6512 39.213L37.8442 34.02Z",
  "M26.5418 34.02L21.3488 28.827L16.1558 34.02L21.3488 39.213L26.5418 34.02Z",
  "M32.193 39.6712L27 34.4782L21.807 39.6712L27 44.8642L32.193 39.6712Z",
];

// Trazos vectoriales de apps/web/public/pago/bbva.svg (viewBox 0 0 63.9964 19.184).
const BBVA_PATHS = [
  "M46.1013 2.6L40.5973 13.0747C40.48 13.2987 40.1387 13.2987 40.0213 13.0747L34.5173 2.6C34.464 2.49334 34.3573 2.42934 34.24 2.42934H31.5733C31.392 2.42934 31.2747 2.62134 31.36 2.78134L40.032 19.016C40.1493 19.24 40.4693 19.24 40.5973 19.016L49.2693 2.78134C49.3547 2.62134 49.2373 2.42934 49.056 2.42934H46.3893C46.2613 2.42934 46.1547 2.49334 46.1013 2.6Z",
  "M49.2267 16.584L54.7307 6.10933C54.848 5.88533 55.1893 5.88533 55.3067 6.10933L60.8107 16.584C60.864 16.6907 60.9707 16.7547 61.088 16.7547H63.7547C63.936 16.7547 64.0533 16.5627 63.968 16.4027L55.296 0.168C55.1787 -0.056 54.8587 -0.056 54.7307 0.168L46.0587 16.4027C45.9733 16.5627 46.0907 16.7547 46.272 16.7547H48.9387C49.056 16.744 49.1733 16.68 49.2267 16.584Z",
  "M11.6053 10.152C12.7573 9.576 13.472 8.328 13.472 6.80267C13.472 4.18933 11.4347 2.41867 8.56533 2.41867H0.32C0.138667 2.41867 0 2.55733 0 2.73867V18.856C0 19.0373 0.138667 19.176 0.32 19.176H8.21333C12.16 19.176 14.24 17.48 14.24 14.152C14.24 10.9093 11.6053 10.152 11.6053 10.152ZM3.09333 4.85067H7.98933C9.792 4.85067 10.7093 5.61867 10.7093 7.048C10.7093 8.47733 9.792 9.24533 7.98933 9.24533H3.09333C2.92267 9.24533 2.77333 9.10666 2.77333 8.92533V5.17067C2.77333 4.98933 2.912 4.85067 3.09333 4.85067ZM8.05333 16.744H3.09333C2.912 16.744 2.77333 16.6053 2.77333 16.424V11.976C2.77333 11.8053 2.912 11.656 3.09333 11.656H8.05333C10.4213 11.656 11.4773 12.328 11.4773 14.1947C11.4667 16.0827 10.4427 16.744 8.05333 16.744Z",
  "M28.5333 10.152C29.6853 9.576 30.4 8.328 30.4 6.80267C30.4 4.18933 28.3627 2.41867 25.4933 2.41867H17.2373C17.056 2.41867 16.9173 2.55733 16.9173 2.73867V18.856C16.9173 19.0373 17.056 19.176 17.2373 19.176H25.1307C29.0773 19.176 31.1573 17.48 31.1573 14.152C31.168 10.9093 28.5333 10.152 28.5333 10.152ZM20.0213 4.85067H24.9173C26.72 4.85067 27.6373 5.61867 27.6373 7.048C27.6373 8.47733 26.72 9.24533 24.9173 9.24533H20.0213C19.84 9.24533 19.7013 9.10666 19.7013 8.92533V5.17067C19.7013 4.98933 19.84 4.85067 20.0213 4.85067ZM24.9707 16.744H20.0107C19.84 16.744 19.6907 16.6053 19.6907 16.424V11.976C19.6907 11.8053 19.8293 11.656 20.0107 11.656H24.9707C27.3387 11.656 28.3947 12.328 28.3947 14.1947C28.3947 16.0827 27.36 16.744 24.9707 16.744Z",
];

// Trazos vectoriales de apps/web/public/pago/plin.svg (viewBox 0 0 34 34).
const PLIN_BG =
  "M17 0C26.3888 0 34 7.61124 34 17C34 26.3888 26.3888 34 17 34C14.96 34 12.988 33.626 11.186 32.946C9.52 32.334 7.65 32.334 5.95 32.946C4.148 33.592 2.89 33.49 1.768 32.504C0.612 31.518 0.306 30.26 0.918 28.39C1.53 26.52 1.564 24.548 0.952 22.644C0.34 20.842 0 18.972 0 17C0 7.61124 7.61124 0 17 0Z";
const PLIN_BLANCO = [
  "M5.338 14.11C5.338 13.532 5.814 13.124 6.426 13.192C6.732 13.226 7.072 13.362 7.412 13.43C7.888 13.498 8.33 13.362 8.772 13.226C9.214 13.09 9.656 13.022 10.132 13.022C12.036 13.022 13.26 14.756 13.26 17.102C13.26 19.448 12.002 21.148 10.064 21.148C9.554 21.148 9.078 21.046 8.602 20.91C7.99 20.74 7.446 21.012 7.446 21.658V23.596C7.446 24.14 6.732 24.514 6.222 24.378C5.712 24.242 5.338 23.698 5.338 23.154V14.11ZM9.248 14.45C8.092 14.45 7.378 15.572 7.378 17.102C7.378 18.666 8.092 19.856 9.248 19.856C10.37 19.856 11.084 18.7 11.084 17.136C11.084 15.572 10.37 14.45 9.248 14.45Z",
  "M16.49 10.37H14.79C14.6773 10.37 14.586 10.4613 14.586 10.574V20.842C14.586 20.9547 14.6773 21.046 14.79 21.046H16.49C16.6027 21.046 16.694 20.9547 16.694 20.842V10.574C16.694 10.4613 16.6027 10.37 16.49 10.37Z",
  "M20.026 13.294H18.462C18.3118 13.294 18.19 13.4158 18.19 13.566V20.774C18.19 20.9242 18.3118 21.046 18.462 21.046H20.026C20.1762 21.046 20.298 20.9242 20.298 20.774V13.566C20.298 13.4158 20.1762 13.294 20.026 13.294Z",
  "M21.93 14.688C21.93 13.736 22.338 13.26 22.984 13.26C23.358 13.26 23.732 13.396 24.106 13.464C24.548 13.532 24.956 13.396 25.398 13.26C25.772 13.124 26.18 13.09 26.588 13.09C27.914 13.09 28.662 14.008 28.662 15.504V20.264C28.662 20.74 28.322 21.046 27.846 21.046H27.302C26.826 21.046 26.52 20.74 26.52 20.264V15.912C26.52 14.926 26.01 14.348 25.228 14.348C24.48 14.348 24.004 14.926 24.004 15.912V20.264C24.004 20.74 23.664 21.046 23.188 21.046H22.712C22.236 21.046 21.93 20.74 21.93 20.264V14.688Z",
];
const PLIN_PUNTO =
  "M19.244 12.682C19.8261 12.682 20.298 12.2101 20.298 11.628C20.298 11.0459 19.8261 10.574 19.244 10.574C18.6619 10.574 18.19 11.0459 18.19 11.628C18.19 12.2101 18.6619 12.682 19.244 12.682Z";

// Trazos vectoriales de apps/web/public/pago/yape-glyph.svg (viewBox 0 0 19.3817 23.073).
const YAPE_BLANCO = [
  "M17.5571 15.8159C17.4114 15.7613 17.2595 15.7621 17.1073 15.7643C16.3082 15.7759 15.5107 15.8242 14.714 15.8855C13.9333 15.9459 13.1539 16.0218 12.376 16.1114C12.1525 16.1371 11.9293 16.1625 11.691 16.1896C11.8251 15.7247 11.955 15.2738 12.091 14.8013C12.2452 15.0304 12.4399 15.1481 12.6845 15.1786C12.8574 15.2005 13.0266 15.1725 13.1923 15.124C13.7627 14.9579 14.201 14.6014 14.5455 14.1346C15.2654 13.1585 15.5393 12.0444 15.504 10.8464C15.4956 10.5617 15.4327 10.282 15.2959 10.0262C15.1462 9.74458 14.9237 9.56196 14.5976 9.52121C14.1239 9.46206 13.7542 9.64376 13.4622 10.007C13.4148 10.066 13.3744 10.1302 13.3143 10.2155C13.3143 10.112 13.321 10.0353 13.3128 9.95995C13.2947 9.7925 13.1807 9.70079 13.0141 9.72152C12.6412 9.76783 12.3574 9.93305 12.242 10.3156C12.2185 10.3938 12.1902 10.4706 12.1683 10.5493C11.948 11.3442 11.7308 12.1397 11.5081 12.9338C11.4189 13.252 11.346 13.5748 11.2339 13.8864C11.1701 14.0639 11.0731 14.2165 10.8928 14.2963C10.7285 14.3692 10.6481 14.3247 10.628 14.1467C10.609 13.9787 10.6321 13.812 10.6595 13.6466C10.7861 12.8763 11.0166 12.133 11.2422 11.3883C11.3332 11.0868 11.453 10.7938 11.5218 10.4862C11.569 10.2755 11.4968 10.1426 11.2991 10.0532C11.2207 10.0178 11.1387 9.99463 11.0523 9.98836C10.749 9.96572 10.6074 10.0537 10.4948 10.3343C10.4841 10.3612 10.4855 10.3979 10.4495 10.4102C10.0329 9.97664 9.428 9.9642 8.94335 10.277C8.68147 10.4458 8.46002 10.6577 8.2674 10.9002C7.75505 11.5461 7.43441 12.2844 7.23238 13.0771C7.09123 13.6315 7.00821 14.1926 7.11539 14.7653C7.23956 15.4286 7.69266 15.7834 8.35203 15.7187C8.83526 15.6712 9.17541 15.3972 9.42335 14.9938C9.44387 14.9605 9.45257 14.9164 9.49474 14.8933C9.54529 15.3072 9.8266 15.5231 10.2362 15.475C10.4519 15.4499 10.6523 15.3813 10.8485 15.2859C10.8504 15.3012 10.8548 15.3133 10.8526 15.3233C10.767 15.6387 10.679 15.9537 10.5961 16.2697C10.5789 16.3346 10.5338 16.3405 10.4836 16.3477C10.2482 16.3807 10.013 16.4128 9.77776 16.4458C8.57074 16.6149 7.36788 16.8091 6.16794 17.0223C5.98725 17.0545 5.80676 17.0865 5.61474 17.1203C5.62445 17.0865 5.62849 17.0717 5.63294 17.057C6.24641 15.0484 6.85977 13.0395 7.47334 11.0308C7.51672 10.8888 7.55797 10.7465 7.55777 10.5968C7.55757 10.3922 7.46545 10.2972 7.2609 10.3164C6.77979 10.3621 6.37796 10.5374 6.17755 11.0197C6.1462 11.0951 6.10899 11.1683 6.08119 11.245C5.94064 11.6325 5.80838 12.0232 5.66176 12.4086C5.41089 13.0671 5.14193 13.7182 4.75283 14.3107C4.62634 14.5038 4.48619 14.6861 4.30206 14.8285C4.19589 14.9109 4.08143 14.9751 3.94179 14.9788C3.74785 14.9841 3.67889 14.917 3.68657 14.7215C3.69234 14.5769 3.72247 14.4357 3.75908 14.2961C3.91348 13.7122 4.13816 13.1516 4.31673 12.576C4.40915 12.2789 4.50804 11.983 4.51956 11.6675C4.52381 11.5476 4.47841 11.4572 4.38174 11.3879C4.13947 11.2145 3.86899 11.1656 3.58182 11.219C3.35856 11.2602 3.27999 11.3763 3.32974 11.6089C3.37474 11.8209 3.35087 12.0171 3.26846 12.2127C3.22458 12.3166 3.18777 12.4237 3.15006 12.5297C2.92599 13.1593 2.64206 13.7686 2.51738 14.4316C2.44579 14.8124 2.39331 15.1934 2.46025 15.5802C2.53942 16.0359 2.83195 16.2819 3.29344 16.2859C3.45441 16.2873 3.61165 16.2651 3.76676 16.2228C4.16839 16.1136 4.50298 15.896 4.8036 15.5608C4.79743 15.6112 4.79824 15.6309 4.79247 15.6482C4.61148 16.1988 4.42886 16.7487 4.24969 17.2998C4.23078 17.3575 4.1963 17.3742 4.14392 17.3899C3.46058 17.595 2.82234 17.897 2.22849 18.2915C1.49864 18.7762 0.862022 19.3516 0.455033 20.1457C0.172719 20.6963 -0.028702 21.2676 0.00335154 21.8996C0.0320683 22.4684 0.353716 22.8672 0.90712 23.0042C1.62372 23.181 2.26409 23.011 2.83731 22.5613C3.35542 22.1548 3.72682 21.6274 4.05261 21.0641C4.43685 20.4003 4.7406 19.6985 5.01624 18.9853L5.02554 18.9606L5.21342 18.4666L5.5472 18.3991C5.55721 18.3964 5.56732 18.3944 5.57784 18.3923C5.72 18.3636 5.86217 18.3348 6.00424 18.3063C7.38446 18.0271 8.76509 17.7513 10.1572 17.5384C10.2549 17.5235 10.2471 17.5502 10.2289 17.6241C10.1809 17.8165 10.1343 18.0106 10.1523 18.2121C10.1645 18.3471 10.2263 18.4263 10.3595 18.4407C10.7343 18.4805 11.0404 18.3645 11.1635 18.0154C11.2286 17.8318 11.2819 17.6449 11.3297 17.4565C11.3458 17.3922 11.3735 17.3633 11.4459 17.3556C11.7439 17.3244 12.0409 17.2809 12.3388 17.2475C13.8144 17.0828 15.2937 16.9592 16.7733 16.8405C17.0058 16.8222 17.2402 16.815 17.4677 16.7532C17.6048 16.7162 17.7106 16.6442 17.7462 16.4999C17.7714 16.3981 17.794 16.2945 17.8033 16.1904C17.82 16 17.739 15.8838 17.5571 15.8159ZM12.381 13.8902C12.5966 13.1062 12.7979 12.3177 13.1478 11.5789C13.2381 11.3883 13.3479 11.2088 13.498 11.0576C13.6086 10.9462 13.7403 10.8771 13.895 10.8499C14.0852 10.8167 14.2218 10.8901 14.2973 11.0684C14.3371 11.1624 14.3611 11.3105 14.3588 11.472C14.3356 11.9691 14.1659 12.4524 13.9572 12.9244C13.8337 13.203 13.6875 13.4693 13.4877 13.7015C13.3091 13.9092 13.1078 14.0841 12.8206 14.1183C12.6751 14.1355 12.5437 14.0983 12.4251 14.0106C12.3813 13.9784 12.3672 13.9415 12.381 13.8902ZM10.1352 11.4849C10.1183 11.8396 10.0077 12.1726 9.88858 12.5016C9.73124 12.937 9.55874 13.3664 9.34124 13.776C9.25155 13.945 9.15195 14.1076 9.01383 14.2424C8.92303 14.3308 8.82151 14.4008 8.69107 14.4161C8.46154 14.443 8.30441 14.3439 8.23797 14.1229C8.15546 13.8481 8.19935 13.5737 8.26143 13.3033C8.41058 12.654 8.65548 12.0494 9.11555 11.5509C9.24812 11.407 9.392 11.2762 9.56552 11.1823C9.61638 11.1549 9.67058 11.1305 9.72639 11.1149C9.98545 11.0434 10.126 11.1478 10.1351 11.415C10.1359 11.4381 10.1352 11.4615 10.1352 11.4849ZM3.5347 19.4211C3.24784 20.0807 2.90404 20.7065 2.4288 21.2521C2.23264 21.477 2.00766 21.6685 1.74627 21.8129C1.62726 21.8783 1.49561 21.953 1.36305 21.8642C1.23574 21.7789 1.24818 21.6323 1.26193 21.5005C1.3135 21.0054 1.52251 20.5776 1.83273 20.1937C2.32829 19.5803 2.92336 19.0977 3.65877 18.7984C3.68749 18.7867 3.71691 18.7766 3.74654 18.7666C3.75351 18.7642 3.7616 18.7653 3.7884 18.7639C3.71469 18.9942 3.62712 19.2087 3.5347 19.4211Z",
  "M16.602 12.851L16.6394 12.6779L16.8327 12.6573C17.4346 12.5888 17.9777 12.3679 18.4623 12.0021C18.9366 11.6445 19.2696 11.2006 19.3625 10.5947C19.4721 9.88048 19.1093 9.34214 18.4 9.2117C17.9717 9.13293 17.5818 9.25336 17.2235 9.48562C16.7909 9.76652 16.4736 10.1538 16.2392 10.6063C15.8038 11.4468 15.6141 12.3519 15.5562 13.2893C15.5601 13.5093 15.5766 13.7268 15.6311 13.9393C15.7517 14.4082 16.0211 14.7259 16.5193 14.8185C17.2787 14.9597 18.331 14.4603 18.6918 13.7733C18.8131 13.5417 18.8737 13.2911 18.8048 13.028C18.7482 12.813 18.6043 12.7588 18.4158 12.8766C18.2919 12.9544 18.2019 13.0681 18.1006 13.1705C17.8281 13.4458 17.5223 13.6699 17.1313 13.745C16.8718 13.7947 16.6572 13.6592 16.5846 13.4053C16.5362 13.2342 16.5558 13.0656 16.5916 12.8958L16.602 12.851ZM16.9181 11.652C17.0701 11.1153 17.278 10.6084 17.6898 10.2111C17.7315 10.171 17.7792 10.1354 17.8292 10.1065C18.083 9.96056 18.3121 10.0956 18.3139 10.4028C18.3093 10.468 18.3018 10.5461 18.2714 10.618C18.0253 11.1962 17.6105 11.5759 16.9854 11.7076C16.9324 11.719 16.8989 11.7206 16.9181 11.652Z",
];
const YAPE_TURQUESA_PATH =
  "M14.9194 3.9889C14.9194 6.19199 13.0594 7.97789 10.765 7.97789C10.5207 7.97789 10.2809 7.95757 10.0478 7.91884C9.93277 7.89963 9.81902 7.87546 9.70759 7.84735C9.58686 7.81692 9.46825 7.78173 9.35217 7.74118C9.25621 7.72824 9.1646 7.75311 9.0739 7.80802C8.9109 7.90671 8.17498 8.38579 7.98762 8.47538C7.93231 8.50126 7.87457 8.51805 7.81683 8.52958C7.71258 8.5504 7.63877 8.47255 7.63301 8.34929C7.62269 8.13715 7.78438 7.05744 7.77467 6.91568C7.76142 6.8186 7.72512 6.73488 7.6777 6.65793C7.01459 5.95073 6.61093 5.01532 6.61093 3.989C6.61093 1.7857 8.47075 1.0813e-07 10.7651 1.0813e-07C10.7871 1.0813e-07 10.8089 0.000202309 10.8308 0.00040454C10.9829 0.00273019 11.1327 0.0127407 11.2803 0.0303348C11.4901 0.0552091 11.6951 0.0951496 11.8941 0.149145C11.8966 0.149448 11.8998 0.150662 11.9025 0.151167C12.6331 0.350466 13.2823 0.737029 13.789 1.25383C14.4897 1.96801 14.9194 2.92992 14.9194 3.9889Z";
const YAPE_MORADOS = [
  "M11.5067 5.91625C11.4691 5.91625 11.4308 5.90705 11.3952 5.88764C11.2817 5.82596 11.2398 5.68389 11.3014 5.57034L12.9243 2.58673C12.9861 2.47318 13.1281 2.43121 13.2416 2.4932C13.3551 2.55488 13.397 2.69695 13.3354 2.8105L11.7125 5.79411C11.6701 5.87196 11.5897 5.91625 11.5067 5.91625Z",
  "M9.8001 2.39269C9.70273 2.39269 9.60839 2.40209 9.52032 2.41999C9.36986 2.45083 9.23618 2.50371 9.12344 2.57733C9.00959 2.65124 8.91595 2.747 8.84558 2.86176C8.7751 2.97623 8.73081 3.10606 8.71372 3.24742C8.69825 3.37452 8.70331 3.49202 8.72838 3.59697C8.75396 3.70385 8.80584 3.80335 8.88228 3.89263C8.95731 3.9804 9.05974 4.06251 9.18674 4.13703C9.31182 4.21064 9.46814 4.28001 9.65126 4.34341C9.82649 4.4063 9.97695 4.46525 10.0981 4.51854C10.2163 4.57081 10.3108 4.62542 10.3797 4.68103C10.4451 4.73401 10.4906 4.79195 10.5146 4.85282C10.5388 4.9141 10.5457 4.98852 10.5353 5.07376C10.5256 5.15576 10.4987 5.22776 10.4556 5.28792C10.4121 5.34829 10.3554 5.39783 10.2872 5.43484C10.2171 5.47236 10.1346 5.49804 10.0412 5.51078C9.99424 5.51705 9.9449 5.52029 9.89455 5.52029C9.84257 5.52029 9.78787 5.51685 9.73215 5.51007C9.61628 5.49612 9.55106 5.46963 9.45237 5.42938L9.44296 5.42574C9.34185 5.38469 9.27663 5.32857 9.20787 5.26477C9.13729 5.19955 9.0832 5.11957 9.04629 5.02684C9.00948 4.93382 8.99341 4.82562 8.99856 4.70459C9.00595 4.63967 8.98744 4.57587 8.94629 4.5243C8.90483 4.47273 8.84557 4.43987 8.77934 4.43168C8.76923 4.43036 8.75862 4.42976 8.7484 4.42976C8.62251 4.42976 8.51614 4.52278 8.50097 4.64604V4.64655L8.50087 4.64716C8.48469 4.81743 8.49673 4.98084 8.53677 5.13231C8.57722 5.286 8.65032 5.42493 8.75376 5.54587C8.87399 5.68652 8.98896 5.77681 9.1377 5.8483C9.29756 5.92485 9.45257 5.98178 9.69019 6.01059C9.75733 6.01878 9.82407 6.02293 9.88817 6.02293C9.99222 6.02293 10.0937 6.01191 10.1898 5.99047C10.3457 5.95559 10.4853 5.89745 10.6045 5.81726C10.7244 5.73687 10.8238 5.63444 10.8998 5.51301C10.9762 5.39136 11.0242 5.25203 11.043 5.09904C11.0576 4.97952 11.0525 4.86749 11.0282 4.76546C11.0046 4.66424 10.9663 4.57162 10.9148 4.49053C10.8637 4.41034 10.803 4.33896 10.7339 4.27879C10.6656 4.21903 10.5923 4.16817 10.5163 4.12752L10.5156 4.12722L10.515 4.12702C10.4339 4.08677 10.3385 4.0433 10.2312 3.99779C10.1242 3.95249 9.99829 3.90234 9.85744 3.84895C9.71446 3.79728 9.59757 3.74925 9.50899 3.70618C9.42234 3.66421 9.35469 3.62094 9.30767 3.57827C9.26409 3.53843 9.23598 3.49545 9.22365 3.45066C9.2105 3.40293 9.20807 3.3458 9.21586 3.28089C9.23264 3.14216 9.30211 3.03942 9.42851 2.96682C9.52537 2.91121 9.64621 2.8829 9.78746 2.8829C9.84469 2.8829 9.90577 2.88765 9.96886 2.89685C10.2272 2.93517 10.5007 3.18341 10.4972 3.49201C10.4898 3.55754 10.5087 3.62185 10.5503 3.67382C10.592 3.7262 10.6521 3.75957 10.7192 3.76766C10.7297 3.76877 10.7402 3.76958 10.7507 3.76958C10.8695 3.76958 10.9709 3.68798 10.9969 3.57594L10.9988 3.57493L11.0014 3.54985C11.0185 3.38443 11.0047 3.25278 10.9552 3.10909C10.912 2.98482 10.8768 2.93851 10.8119 2.85448C10.8029 2.84296 10.7936 2.83062 10.7832 2.81717C10.7012 2.70948 10.6142 2.63547 10.4828 2.56145C10.33 2.4754 10.1803 2.42586 10.0109 2.40543C9.93904 2.39704 9.86815 2.39269 9.8001 2.39269Z",
];

const fmtSoles = new Intl.NumberFormat("es-PE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const fmtCantidad = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "setiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const soles = (n) => `S/ ${fmtSoles.format(Number(n) || 0)}`;

/** Acepta Date, Timestamp de Firestore o ISO; devuelve Date o null. */
function aFecha(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor.toDate === "function") return valor.toDate();
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "4 de diciembre del 2026" en hora de Lima. */
const fecha = (valor) => {
  const d = aFecha(valor);
  if (!d) return "—";
  const lima = new Date(d.getTime() - 5 * 3600 * 1000);
  return `${lima.getUTCDate()} de ${MESES[lima.getUTCMonth()]} del ${lima.getUTCFullYear()}`;
};

const cantidadTexto = (item) => {
  const n = fmtCantidad.format(item.cantidad);
  return item.unidad === "unidad" || item.unidad === "servicio"
    ? n
    : `${n} ${UNIDAD_LABELS[item.unidad] || item.unidad}`;
};

interface TextoOpts {
  font?: string;
  size?: number;
  color?: string;
  o?: PDFKit.Mixins.TextOptions;
}

const caja = (
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | null,
  radio = 0,
  borde?: string,
) => {
  if (radio) doc.roundedRect(x, y, w, h, radio);
  else doc.rect(x, y, w, h);
  if (fill && borde) doc.lineWidth(0.75).fillAndStroke(fill, borde);
  else if (fill) doc.fill(fill);
  else if (borde) doc.lineWidth(0.75).stroke(borde);
};

const texto = (doc: PDFKit.PDFDocument, s: string, x: number, y: number, opts: TextoOpts = {}) => {
  doc
    .font(opts.font || "Helvetica")
    .fontSize(opts.size || 8)
    .fillColor(opts.color || INK);
  doc.text(s, x, y, { lineBreak: false, ...opts.o });
};

/** Altura que ocupa un texto con ancho dado. */
const alto = (doc, s, w, font, size, lineGap = 0) => {
  doc.font(font).fontSize(size);
  return doc.heightOfString(s, { width: w, lineGap });
};

function dibujarLogoEmpresa(doc, x, y, size) {
  doc
    .save()
    .translate(x, y)
    .scale(size / 54);
  doc.path(LOGO_TRIANGULO).fill(RED);
  doc.path(LOGO_CIRCULO).lineWidth(0.864).stroke(PAPER);
  LOGO_ROMBOS.forEach((d) => doc.path(d).fill(PAPER));
  doc.restore();
}

function dibujarIconoYape(doc, x, y, size) {
  const s = size / 34;
  doc.save();
  doc.circle(x + size / 2, y + size / 2, size / 2).fill(YAPE_MORADO);
  doc.translate(x + (size - 19.3817 * s) / 2, y + (size - 23.073 * s) / 2).scale(s);
  YAPE_BLANCO.forEach((d) => doc.path(d).fill(PAPER));
  doc.path(YAPE_TURQUESA_PATH).fill(YAPE_TURQUESA);
  YAPE_MORADOS.forEach((d) => doc.path(d).fill(YAPE_MORADO));
  doc.restore();
}

function dibujarIconoPlin(doc, x, y, size) {
  doc
    .save()
    .translate(x, y)
    .scale(size / 34);
  const grad = doc
    .linearGradient(4.08, 29.92, 29.92, 4.08)
    .stop(0, "#0073F5")
    .stop(0.48, "#00C4E0")
    .stop(1, "#0CE0B8");
  doc.path(PLIN_BG).fill(grad);
  PLIN_BLANCO.forEach((d) => doc.path(d).fill(PAPER));
  doc.path(PLIN_PUNTO).fill(PLIN_PUNTO_ROSA);
  doc.restore();
}

function dibujarLogoBbva(doc, x, y, ancho) {
  doc
    .save()
    .translate(x, y)
    .scale(ancho / 63.9964);
  BBVA_PATHS.forEach((d) => doc.path(d).fill(BBVA_AZUL));
  doc.restore();
}

/** Encabezado y regla; devuelve la y siguiente. */
function encabezado(doc, p, ancho) {
  const derecha = MX + ancho;
  const logoSize = 54 * PX;
  dibujarLogoEmpresa(doc, MX, MY, logoSize);
  const tx = MX + logoSize + 9;
  texto(doc, companyData.razonSocial, tx, MY + 2, { font: "Helvetica-Bold", size: 9.4 });
  texto(doc, `${HOJA_GIRO} · R.U.C. ${companyData.ruc}`, tx, MY + 15, { size: 7.5, color: SOFT });
  texto(doc, companyData.direccion, tx, MY + 25, { size: 7.5, color: SOFT });
  texto(doc, `${companyData.whatsappDisplay} · ${WEB}`, tx, MY + 35, { size: 7.5, color: SOFT });
  doc
    .font("Times-Bold")
    .fontSize(21)
    .fillColor(RED)
    .text("PRESUPUESTO", derecha - 220, MY, {
      width: 220,
      align: "right",
      characterSpacing: 0.75,
      lineBreak: false,
    });
  texto(doc, `N.º ${p.numero}`, derecha - 220, MY + 27, {
    font: "Helvetica-Bold",
    size: 8.25,
    o: { width: 220, align: "right" },
  });
  texto(doc, fecha(p.enviadoEl || p.updatedAt || p.createdAt), derecha - 220, MY + 39, {
    size: 8.25,
    color: SOFT,
    o: { width: 220, align: "right" },
  });
  const yRegla = MY + logoSize + 9;
  caja(doc, MX, yRegla, ancho, 1.5, NAVY);
  return yRegla + 9;
}

/** Cabecera corta de las hojas que continúan. */
function cabeceraCorta(doc, p, ancho) {
  texto(doc, companyData.razonSocial, MX, MY, { font: "Times-Bold", size: 10, color: NAVY });
  texto(doc, `PRESUPUESTO ${p.numero}`, MX, MY + 2, {
    font: "Helvetica-Bold",
    size: 8,
    color: SOFT,
    o: { width: ancho, align: "right" },
  });
  caja(doc, MX, MY + 16, ancho, 1, NAVY);
  return MY + 28;
}

const etiqueta = (doc, s, x, y) =>
  texto(doc, s, x, y, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: SOFT,
    o: { characterSpacing: 0.3 },
  });

function tarjetaCliente(doc, c, y, ancho) {
  const h = 60;
  const x = MX;
  const wDer = 118;
  const xDer = MX + ancho - wDer;
  const wIzq = xDer - 20 - x;
  etiqueta(doc, "CLIENTE", x, y + 2);
  doc
    .font("Times-Bold")
    .fontSize(14.25)
    .fillColor(NAVY)
    .text(c.fullName || "—", x, y + 14, { width: wIzq, lineBreak: false, ellipsis: true });
  etiqueta(doc, "DNI / RUC", xDer, y + 2);
  texto(doc, c.dniRuc || "—", xDer, y + 17, { size: 8.25, o: { width: wDer, ellipsis: true } });
  etiqueta(doc, "DIRECCIÓN", x, y + 38);
  texto(doc, [c.address, c.district].filter(Boolean).join(", ") || "—", x, y + 49, {
    size: 8.25,
    o: { width: wIzq, ellipsis: true },
  });
  etiqueta(doc, "TELÉFONO", xDer, y + 38);
  texto(doc, c.phone || "—", xDer, y + 49, { size: 8.25, o: { width: wDer, ellipsis: true } });
  return y + h + 9;
}

const COL = { ref: 0, cant: 36 * PX, importe: 84 * PX, gap: 0 };

function cabeceraTabla(doc, y, ancho) {
  const xImp = MX + ancho - 12 - COL.importe;
  const xCant = xImp - COL.gap - COL.cant;
  const o = { characterSpacing: 0.3 };
  caja(doc, MX, y, ancho, 19, TINT, 5);
  texto(doc, "DESCRIPCIÓN", MX + 12 + COL.ref + COL.gap, y + 6, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: SOFT,
    o,
  });
  texto(doc, "CANT.", xCant, y + 6, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: SOFT,
    o: { ...o, width: COL.cant, align: "center" },
  });
  texto(doc, "IMPORTE", xImp, y + 6, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: SOFT,
    o: { ...o, width: COL.importe, align: "right" },
  });
  return y + 23;
}

/** Dibuja una fila y devuelve la y siguiente (o solo su alto si `medir`). El dibujo va solo en el anexo de croquis. */
function fila(doc, y, it, i, ancho, medir) {
  const { titulo, detalle } = partirDescripcion(it.descripcion);
  const xImp = MX + ancho - 12 - COL.importe;
  const xCant = xImp - COL.gap - COL.cant;
  const xDesc = MX + 12 + COL.ref + COL.gap;
  const wDesc = xCant - COL.gap - xDesc;
  const hT = alto(doc, titulo, wDesc, "Helvetica-Bold", 10);
  const hD = detalle ? alto(doc, detalle, wDesc, "Helvetica", 8.25, 2) + 3 : 0;
  const hTexto = 10 + hT + hD;
  const h = Math.max(hTexto, 14) + 16;
  if (medir) return h;
  texto(doc, String(i + 1).padStart(2, "0"), xDesc, y + 8, { size: 7.5, color: SOFT });
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(NAVY)
    .text(titulo, xDesc, y + 18, { width: wDesc });
  if (detalle)
    doc
      .font("Helvetica")
      .fontSize(8.25)
      .fillColor(SOFT)
      .text(detalle, xDesc, doc.y + 3, { width: wDesc, lineGap: 2 });
  const yc = y + h / 2 - 5;
  texto(doc, cantidadTexto(it), xCant, yc, { size: 8.25, o: { width: COL.cant, align: "center" } });
  texto(doc, soles(it.importe), xImp - 10, yc, {
    font: "Helvetica-Bold",
    size: 9,
    o: { width: COL.importe + 10, align: "right" },
  });
  caja(doc, MX, y + h - 0.5, ancho, 0.5, LINE);
  return y + h;
}

/** Total en una sola barra: la forma de pago va en los términos y en el bloque de pago. */
function barraTotal(doc, p, y, ancho) {
  const h = 34;
  caja(doc, MX, y, ancho, h, NAVY, 6);
  texto(doc, "TOTAL A PAGAR", MX + 12, y + 8, {
    font: "Helvetica-Bold",
    size: 8.25,
    color: PAPER,
    o: { characterSpacing: 0.3 },
  });
  texto(doc, "Incluye IGV", MX + 12, y + 19, { size: 7.9, color: PAPER });
  doc
    .font("Times-Bold")
    .fontSize(19)
    .fillColor(PAPER)
    .text(soles(p.total), MX + ancho / 2, y + 8, {
      width: ancho / 2 - 12,
      align: "right",
      lineBreak: false,
    });
  return y + h + 9;
}

function calcularTerminos(doc, terms, ancho) {
  const wCol = (ancho - 15) / 2;
  const medida = (lista, desde) =>
    lista.reduce(
      (s, t, i) => s + alto(doc, `${desde + i + 1}. ${t}`, wCol, "Helvetica", 7.5, 3) + 3,
      0,
    );
  const izq = terms.slice(0, TERMS_FIRST_COLUMN);
  const der = terms.slice(TERMS_FIRST_COLUMN);
  const h = 22 + Math.max(medida(izq, 0), medida(der, TERMS_FIRST_COLUMN)) + 5;
  return { wCol, izq, der, h };
}

function terminos(doc, layout, y, ancho) {
  const { wCol, izq, der, h } = layout;
  caja(doc, MX, y, ancho, 0.5, LINE);
  texto(doc, "TÉRMINOS Y CONDICIONES", MX, y + 9, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: NAVY,
    o: { characterSpacing: 0.3 },
  });
  const col = (lista, x, desde) => {
    let yy = y + 22;
    lista.forEach((t, i) => {
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor(INK)
        .text(`${desde + i + 1}. ${t}`, x, yy, { width: wCol, lineGap: 3 });
      yy = doc.y + 3;
    });
  };
  col(izq, MX, 0);
  col(der, MX + wCol + 15, TERMS_FIRST_COLUMN);
  return { y: y + h + 9, h };
}

function pagoQr(doc, y, ancho) {
  const h = 78 + 18;
  caja(doc, MX, y, ancho, h, null, 6, LINE);
  const q = 78;
  caja(doc, MX + 12, y + 9, q, q, PAPER);
  if (fs.existsSync(QR))
    doc.image(QR, MX + 12, y + 9, { fit: [q, q], align: "center", valign: "center" });
  else
    texto(doc, "QR pendiente", MX + 12, y + 9 + q / 2 - 4, {
      size: 8,
      color: SOFT,
      o: { width: q, align: "center" },
    });
  const x = MX + 12 + q + 12;
  texto(doc, "PAGA POR QR", x, y + 9, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: NAVY,
    o: { characterSpacing: 0.3 },
  });
  texto(doc, "Escanee el QR con Yape, Plin o la app de su banco e ingrese el monto.", x, y + 21, {
    size: 7.9,
    o: { width: 190, lineBreak: true },
  });
  const iconSize = 34 * PX;
  const yIcon = y + 48;
  dibujarIconoYape(doc, x, yIcon, iconSize);
  dibujarIconoPlin(doc, x + iconSize + 6, yIcon, iconSize);
  texto(doc, "Aceptamos Yape y Plin", x + iconSize * 2 + 12, yIcon + iconSize / 2 - 4, {
    font: "Helvetica-Bold",
    size: 7.9,
  });
  const xd = x + 205;
  caja(doc, xd, y + 9, 0.75, h - 18, LINE);
  texto(doc, "TRANSFERENCIA", xd + 12, y + 9, {
    font: "Helvetica-Bold",
    size: 7.5,
    color: NAVY,
    o: { characterSpacing: 0.3 },
  });
  dibujarLogoBbva(doc, xd + 12, y + 24, 64 * PX);
  texto(doc, `Cuenta corriente soles: ${HOJA_PAGO.cuentaCorrienteSoles}`, xd + 12, y + 46, {
    font: "Helvetica-Bold",
    size: 7.5,
  });
  texto(doc, `C.C.I.: ${HOJA_PAGO.cci}`, xd + 12, y + 57, { font: "Helvetica-Bold", size: 7.5 });
  return y + h + 9;
}

function firmas(doc, y, ancho) {
  const yy = y + 26;
  const w = (ancho - 42) / 2;
  caja(doc, MX, yy, w, 0.75, INK);
  caja(doc, MX + w + 42, yy, w, 0.75, INK);
  texto(doc, "Cliente", MX, yy + 4, {
    font: "Helvetica-Bold",
    size: 7.9,
    o: { width: w, align: "center" },
  });
  texto(doc, companyData.razonSocial, MX + w + 42, yy + 4, {
    font: "Helvetica-Bold",
    size: 7.9,
    o: { width: w, align: "center" },
  });
  return yy + 30;
}

/** Tarjetas del anexo: una por línea con vano dibujable. */
function tarjetasCroquis(items) {
  return items.flatMap((it, i) =>
    it.vano && !sinDibujo(it.descripcion)
      ? [
          {
            codigo: codigoVano(it.descripcion, it.vano.apertura, i + 1),
            ...partirDescripcion(it.descripcion),
            importe: it.importe,
            vano: it.vano,
          },
        ]
      : [],
  );
}

function hojaAnexo(doc, p, ancho, tarjetas, todas, total) {
  doc.addPage();
  let y = encabezado(doc, p, ancho) + 3;
  doc
    .font("Times-Bold")
    .fontSize(13.5)
    .fillColor(NAVY)
    .text("Anexo · Croquis por ambiente", MX, y, { lineBreak: false });
  const sub = `Presupuesto N.º ${p.numero} · Cliente: ${(p.cliente && p.cliente.fullName) || "—"} · Croquis referenciales · medidas finales se confirman en obra`;
  const hSub = alto(doc, sub, ancho, "Helvetica", 8.25);
  doc
    .font("Helvetica")
    .fontSize(8.25)
    .fillColor(SOFT)
    .text(sub, MX, y + 19, { width: ancho });
  y += 19 + hSub + 10;
  const gap = 9;
  const cw = (ancho - gap * 2) / 3;
  const ch = 138;
  tarjetas.forEach((t, k) => {
    const x = MX + (k % 3) * (cw + gap);
    const yt = y + Math.floor(k / 3) * (ch + gap);
    caja(doc, x, yt, cw, ch, TINT, 6);
    doc
      .font("Times-Bold")
      .fontSize(10)
      .fillColor(NAVY)
      .text(t.codigo, x + 9, yt + 9, { lineBreak: false });
    texto(doc, soles(t.importe), x + 9, yt + 10, {
      font: "Helvetica-Bold",
      size: 8.25,
      o: { width: cw - 18, align: "right" },
    });
    dibujarVano(doc, vanoEsquema(t.vano), x + 9, yt + 26, cw - 18, 60);
    doc
      .font("Helvetica-Bold")
      .fontSize(8.25)
      .fillColor(INK)
      .text(t.titulo, x + 9, yt + 94, { width: cw - 18, height: 12, ellipsis: true });
    if (t.detalle)
      doc
        .font("Helvetica")
        .fontSize(7.9)
        .fillColor(SOFT)
        .text(t.detalle, x + 9, yt + 107, { width: cw - 18, height: 22, ellipsis: true });
  });
  const yLey = y + 3 * (ch + gap) + 2;
  caja(doc, MX, yLey, ancho, 22, TINT, 4.5);
  texto(doc, "F = paño fijo", MX + 12, yLey + 7, { size: 7.9 });
  // Helvetica estándar no trae flechas: se dibujan con trazos.
  const flecha = (x, dir) => {
    doc.save().lineWidth(0.8).strokeColor(INK).lineCap("round");
    doc
      .moveTo(x, yLey + 11)
      .lineTo(x + dir * 10, yLey + 11)
      .stroke();
    doc
      .moveTo(x + dir * 10, yLey + 11)
      .lineTo(x + dir * 7, yLey + 8.5)
      .stroke();
    doc
      .moveTo(x + dir * 10, yLey + 11)
      .lineTo(x + dir * 7, yLey + 13.5)
      .stroke();
    doc.restore();
  };
  flecha(MX + 90, 1);
  flecha(MX + 116, -1);
  texto(doc, "= hoja corrediza", MX + 120, yLey + 7, { size: 7.9 });
  texto(doc, `Total ${todas.length} vanos: ${soles(total)}`, MX + 230, yLey + 7, {
    font: "Helvetica-Bold",
    size: 7.9,
    color: NAVY,
  });
}

/**
 * Genera el PDF del presupuesto.
 * @param {object} p documento `presupuestos/{numero}`
 * @return {Promise<Buffer>}
 */
function renderPresupuestoPdf(p) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: MY, left: MX, right: MX, bottom: 0 },
      bufferPages: true,
      info: { Title: `Presupuesto ${p.numero}`, Author: companyData.razonSocial },
    });
    const partes = [];
    doc.on("data", (parte) => partes.push(parte));
    doc.on("end", () => resolve(Buffer.concat(partes)));
    doc.on("error", reject);

    const ancho = doc.page.width - MX * 2;
    const limite = doc.page.height - MY - 30; // sitio para el pie
    const { notas, condiciones } = splitNotas(p.notas);
    const items = p.items || [];
    const terms = buildSheetTerms(p.validezDias, condiciones);
    const croquis = tarjetasCroquis(items);

    // --- Hoja 1 ---
    let y = encabezado(doc, p, ancho);
    if (p.estado === "borrador") {
      texto(doc, "BORRADOR: no válido como presupuesto definitivo", MX, y - 2, {
        font: "Helvetica-Bold",
        size: 7.5,
        color: SOFT,
        o: { width: ancho, align: "right" },
      });
      y += 10;
    }
    y = tarjetaCliente(doc, p.cliente || {}, y, ancho);
    doc
      .font("Times-Bold")
      .fontSize(11.25)
      .fillColor(NAVY)
      .text("Detalle del presupuesto", MX, y, { lineBreak: false });
    texto(doc, "SUMINISTRO + INSTALACIÓN", MX, y + 3, {
      font: "Helvetica-Bold",
      size: 7.5,
      color: SOFT,
      o: { width: ancho, align: "right", characterSpacing: 0.6 },
    });
    y += 20;
    y = cabeceraTabla(doc, y, ancho);
    items.forEach((it, i) => {
      if (y + fila(doc, y, it, i, ancho, true) > limite) {
        doc.addPage();
        y = cabeceraTabla(doc, cabeceraCorta(doc, p, ancho), ancho);
      }
      y = fila(doc, y, it, i, ancho, false);
    });
    y += 9;

    const asegurar = (h) => {
      if (y + h > limite) {
        doc.addPage();
        y = cabeceraCorta(doc, p, ancho);
      }
    };
    if (notas) {
      const h = alto(doc, notas, ancho, "Helvetica", 7.5, 3) + 30;
      asegurar(h);
      caja(doc, MX, y, ancho, 0.5, LINE);
      texto(doc, "NOTAS", MX, y + 9, {
        font: "Helvetica-Bold",
        size: 7.5,
        color: NAVY,
        o: { characterSpacing: 0.3 },
      });
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor(INK)
        .text(notas, MX, y + 21, { width: ancho, lineGap: 3 });
      y += h + 9;
    }
    asegurar(34 + 9);
    y = barraTotal(doc, p, y, ancho);
    const termLayout = calcularTerminos(doc, terms, ancho);
    asegurar(termLayout.h + 9);
    y = terminos(doc, termLayout, y, ancho).y;
    asegurar(96 + 9);
    y = pagoQr(doc, y, ancho);
    asegurar(56);
    firmas(doc, y, ancho);

    // --- Hoja(s) de croquis: 9 tarjetas por hoja, sin perder ninguna ---
    const totalCroquis = croquis.reduce((s, t) => s + (Number(t.importe) || 0), 0);
    for (let k = 0; k < croquis.length; k += CROQUIS_POR_HOJA) {
      hojaAnexo(doc, p, ancho, croquis.slice(k, k + CROQUIS_POR_HOJA), croquis, totalCroquis);
    }

    // --- Pie de cada página ---
    const { start, count } = doc.bufferedPageRange();
    for (let i = 0; i < count; i++) {
      doc.switchToPage(start + i);
      const yPie = doc.page.height - MY - 8;
      caja(doc, MX, yPie - 9, ancho, 0.5, LINE);
      texto(
        doc,
        `${companyData.razonSocial} · R.U.C. ${companyData.ruc} · Hoja ${i + 1} de ${count}`,
        MX,
        yPie,
        { size: 7.5, color: SOFT, o: { width: ancho, align: "right" } },
      );
    }

    doc.end();
  });
}

export { renderPresupuestoPdf, aFecha };

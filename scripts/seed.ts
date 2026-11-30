import { pool } from "../src/db/client";

type Exercise = [string, number?, string?];
type Block = [string, Exercise[]];
const activation: Block = ["Activación", [["Movilidad y activación muscular (5 min)"]]];
const days: { title: string; blocks: Block[] }[] = [
  { title: "Tren superior · empuje", blocks: [activation, ["Trabajo principal", [["Press inclinado en multifuerza",4,"8–12"],["Press de banca con mancuernas",4,"8–12"],["Cruces en polea",3,"12–15"],["Press cerrado unilateral en máquina",3,"8–10"],["Press cerrado con barra",3,"8–12"],["Fondos en banco",3,"8–12"],["Patada de burro unilateral en polea",3,"8–10"]]], ["Zona media · fuerza", [["Dragon flag en banco",3,"10"],["Crunch en polea con soga",3,"al fallo"]]]] },
  { title: "Tren inferior A · cuádriceps", blocks: [activation, ["Trabajo principal", [["Máquina hack, pies juntos",4,"8–12"],["Hip thrust en máquina",4,"12–15"],["Prensa 45° unipodal",3,"8–10 por lado"],["Pantorrillas en prensa 45°",3,"15–20"],["Sillón de cuádriceps",3,"12–15"],["Aductores en máquina",3,"12–15"],["Sentadilla sissy",2,"al fallo"]]], ["Zona media · antirrotación", [["Press Pallof con disco",3,"20 s por lado"],["Estocada fija con rotación",3,"8–10 por lado"]]]] },
  { title: "Brazos y hombros", blocks: [activation, ["Trabajo principal", [["Press de hombros en máquina",4,"8–12"],["Vuelos laterales en polea",3,"10–12 por lado"],["Posteriores en banco inclinado",3,"8–10"],["Vuelos frontales en polea",3,"8–12"],["Fondos en cajón con lastre",3,"8–12"],["Press cerrado con barra",3,"10–12"],["Extensión tras nuca en polea",3,"8–12 + 10 por lado"],["Drag curl en polea",3,"12–15"],["Martillo en banco inclinado",3,"8–12 por lado"],["Banco Scott 21",3,"21"]]], ["Zona media · resistencia", [["Mountain climbers",3,"40 s"],["Hollow",3,"30 s"]]]] },
  { title: "Tren inferior B · femorales", blocks: [activation, ["Trabajo principal", [["Hip thrust con barra",4,"12–15"],["Peso muerto con barra",4,"8–10"],["Sentadilla búlgara en multifuerza",3,"6–10"],["Sillón femoral",3,"12–15"],["Abductores en polea",3,"15–20"],["Femoral unipodal en polea",2,"12–15 por lado"],["Sóleo en máquina",3,"15–20"]]], ["Zona media", [["Crunch sobre fitball",3,"12"],["Elevación de piernas",3,"12"]]]] },
  { title: "Tren superior · tracción", blocks: [activation, ["Trabajo principal", [["Dominadas con lastre",4,"6–12"],["Jalón al pecho, agarre cerrado",4,"12"],["Remo en T con barra",4,"12"],["Pull over en polea",3,"12"],["Remo en banco inclinado",2,"12–15"],["Curl de bíceps en polea de espalda",3,"al fallo"],["Curl de bíceps en polea de frente",3,"8–12"],["Curl de bíceps con soga",3,"14"],["Curl 21",2,"21"]]], ["Zona media", [["Leg raises colgado con oblicuos",3,"al fallo"],["Crunch en polea",3,"al fallo"]]]] }
];

async function main() {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (const name of ["Valentina Ríos", "Tomás Vega"]) await client.query("INSERT INTO students(name) VALUES($1) ON CONFLICT(name) DO NOTHING", [name]);
    const template = await client.query<{id:number}>("INSERT INTO routine_templates(name) VALUES($1) ON CONFLICT(name) DO UPDATE SET name=EXCLUDED.name RETURNING id", ["FB · Musculación Heavy"]);
    const templateId = template.rows[0].id;
    const existing = await client.query("SELECT 1 FROM template_days WHERE template_id=$1 LIMIT 1", [templateId]);
    if (!existing.rowCount) for (const [index, day] of days.entries()) {
      const d = await client.query<{id:number}>("INSERT INTO template_days(template_id, weekday, title) VALUES($1,$2,$3) RETURNING id", [templateId,index+1,day.title]);
      for (const [blockIndex, [name, exercises]] of day.blocks.entries()) {
        const b = await client.query<{id:number}>("INSERT INTO template_blocks(day_id,position,name) VALUES($1,$2,$3) RETURNING id", [d.rows[0].id,blockIndex+1,name]);
        for (const [exerciseIndex, [exercise,sets,prescription]] of exercises.entries()) await client.query("INSERT INTO template_exercises(block_id,position,name,sets,prescription) VALUES($1,$2,$3,$4,$5)",[b.rows[0].id,exerciseIndex+1,exercise,sets??null,prescription??null]);
      }
    }
    await client.query("COMMIT");
    console.log("Seed ready: two fictional students and five-day template.");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); await pool().end(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

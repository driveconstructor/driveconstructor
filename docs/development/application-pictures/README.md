# Application pictures: the options

The options of
[#158](https://github.com/driveconstructor/driveconstructor/pull/158), kept in
case we want another style later.

| Style              | Home page                  | Schema             |
| ------------------ | -------------------------- | ------------------ |
| A. Blue            |                            |                    |
| B. Black and white | **in the app** (1B and 2A) |                    |
| C. Before #158     |                            | **in the app** now |
| D. Side view       |                            |                    |
| E. Solid           |                            |                    |
| F. In a circle     |                            |                    |

A. Matveev chose 1B and 2A on 2026-12-19. The schema symbols (questions 3-5) are
not decided yet.

![Home page pictures, A to F](home-overview.png)

![Schema symbols, A to F](schema-overview.png)

## Use another style

The drawings are in `svg/`. `<style>-<application>.svg` is for the home page,
`<style>-el-<application>.svg` for the schema. `conveyor-2b` is the inclined
belt with boxes, `conveyor-2c` the inclined belt with loose material.

1. Copy the files over those in `src/images/`:
   - home page: `svg/E-pump.svg` to `src/images/app-pump.svg`
   - schema: `svg/D-el-wind.svg` to `src/images/el-wind.svg`
2. Run `npm run docs:screenshots` and commit the changed guide pictures.

A change of a schema symbol needs A. Matveev's review.

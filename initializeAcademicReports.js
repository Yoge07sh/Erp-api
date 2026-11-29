const mongoose = require("mongoose");

const Student = require("./models/Student");
const StudentAcademicReport = require("./models/StudentAcademicReport");

const MONGO_URI = "mongodb://127.0.0.1:27017/rdcollege_erp?replicaSet=rs0";

const COLLEGE_ID = "rdec-231";

// First run with true and check the output.
// Change to false when you are ready.
const DRY_RUN = false;

async function initializeAcademicReports() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    const students = await Student.find({}).select(
      "_id currentSession year semester",
    );

    console.log(`Total students found: ${students.length}`);

    let created = 0;
    let skipped = 0;
    let failed = 0;
    let collegeUpdated = 0;

    for (const student of students) {
      try {
        // 1. Update collegeId for every student
        if (DRY_RUN) {
          console.log(
            `Would update collegeId for student ${student._id} to ${COLLEGE_ID}`,
          );
        } else {
          await Student.updateOne(
            { _id: student._id },
            {
              $set: {
                collegeId: COLLEGE_ID,
              },
            },
            { runValidators: true },
          );
        }

        collegeUpdated++;

        // 2. Check whether academic report already exists
        const existingReport = await StudentAcademicReport.findOne({
          studentId: student._id,
        });

        if (existingReport) {
          skipped++;
          continue;
        }

        // 3. Check current session
        if (!student.currentSession) {
          console.log(`Skipped ${student._id}: Current session missing`);
          failed++;
          continue;
        }

        // 4. Prepare initial academic record
        const academicRecord = {
          promotionId: `INITIAL-${student._id}`,
          session: student.currentSession,
          year: student.year ? Number(student.year) : undefined,
          semester: student.semester ? Number(student.semester) : undefined,
          status: "Pursuing",
        };

        if (DRY_RUN) {
          console.log("Would create academic report:", {
            studentId: student._id,
            ...academicRecord,
          });

          created++;
          continue;
        }

        // 5. Create academic report
        await StudentAcademicReport.create({
          studentId: student._id,
          academicHistory: [academicRecord],
          overallStatus: "Pursuing",
        });

        created++;
      } catch (error) {
        failed++;
        console.error(`Error for student ${student._id}:`, error.message);
      }
    }

    console.log("\nMigration Summary");
    console.log("-------------------------");
    console.log("Total students:", students.length);
    console.log("College IDs updated / ready:", collegeUpdated);
    console.log("Reports created / ready:", created);
    console.log("Already existing reports:", skipped);
    console.log("Failed:", failed);

    if (DRY_RUN) {
      console.log("\nDRY RUN: No database records were modified.");
      console.log("Set DRY_RUN = false to execute migration.");
    } else {
      console.log("\nMigration completed!");
    }
  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

initializeAcademicReports();

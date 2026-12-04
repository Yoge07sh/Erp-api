const XLSX = require("xlsx");
const Student = require("../models/Student");
const StudentFeeDues = require("../models/studentFeeDuesSchema");

exports.uploadFeeDues = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file",
      });
    }

    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
      cellText: true,
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet, {
      defval: "",
      raw: false,
    });

    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: "Excel file is empty",
      });
    }

    const requiredColumns = ["fileNumber", "rollNumber", "feeDues", "session"];

    const columns = Object.keys(rows[0]).map((col) => col.trim());

    const missingColumns = requiredColumns.filter(
      (column) => !columns.includes(column),
    );

    if (missingColumns.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid Excel columns",
        missingColumns,
      });
    }

    const seen = new Set();
    const results = [];

    let updated = 0;
    let failed = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const excelRow = i + 2;

      try {
        const fileNumber = String(row.fileNumber ?? "")
          .trim()
          .toUpperCase();

        const rollNumber = String(row.rollNumber ?? "")
          .trim()
          .toUpperCase();

        const rawFeeDues = String(row.feeDues ?? "").trim();

        const session = String(row.session ?? "").trim();

        if (!fileNumber || !rollNumber || !rawFeeDues || !session) {
          throw new Error(
            "File number, roll number, fee dues and session are required",
          );
        }

        const feeDues = Number(rawFeeDues.replace(/[₹,\s]/g, ""));

        if (!Number.isFinite(feeDues) || feeDues < 0) {
          throw new Error(`Invalid fee dues amount: ${rawFeeDues}`);
        }

        const key = `${fileNumber}_${rollNumber}_${session}`;

        if (seen.has(key)) {
          throw new Error("Duplicate record in Excel");
        }

        seen.add(key);

        const student = await Student.findOne({
          fileNumber,
          rollNumber,
          status: "Active",
        });

        if (!student) {
          throw new Error("Student not found or details do not match");
        }

        await StudentFeeDues.findOneAndUpdate(
          {
            studentId: student._id,
            session,
          },
          {
            $set: {
              studentId: student._id,
              fileNumber,
              rollNumber,
              feeDues,
              session,
              updatedBy: req.user.id,
            },
          },
          {
            upsert: true,
            new: true,
            runValidators: true,
          },
        );

        updated++;

        results.push({
          row: excelRow,
          fileNumber,
          rollNumber,
          feeDues,
          session,
          status: "Success",
        });
      } catch (error) {
        failed++;

        results.push({
          row: excelRow,
          fileNumber: row.fileNumber,
          rollNumber: row.rollNumber,
          session: row.session,
          status: "Failed",
          message: error.message,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Fee dues upload processed",
      summary: {
        total: rows.length,
        updated,
        failed,
      },
      results,
    });
  } catch (error) {
    console.error("Fee dues upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while processing Excel",
    });
  }
};
